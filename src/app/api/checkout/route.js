import crypto from "node:crypto";
import { dbConnect } from "@/lib/db";
import { Order, User } from "@/lib/models";
import { getSession } from "@/lib/auth";
import {
  applyCoupon,
  computeTotals,
  finalizeOrderStock,
  getShippingSettings,
  nextOrderNumber,
  priceCart,
} from "@/lib/orders";
import { createRazorpayOrder, getRazorpayConfig } from "@/lib/razorpay";
import { sendMail, orderEmailHtml, adminNotifyEmail } from "@/lib/mail";
import { bad, handleError, invalidate, json } from "@/lib/api";

export async function POST(request) {
  try {
    const body = await request.json();
    const { items = [], couponCode, paymentMethod = "razorpay", customer = {}, address = {}, notes } = body;

    if (!items.length) return bad("Your cart is empty");
    if (!customer.name || !customer.phone || !customer.email) return bad("Please fill your name, email and phone");
    if (!/^\S+@\S+\.\S+$/.test(customer.email)) return bad("Please enter a valid email");
    if (!/^[0-9+\-\s]{10,15}$/.test(customer.phone)) return bad("Please enter a valid phone number");
    if (!address.line1 || !address.city || !address.state || !address.pincode)
      return bad("Please fill the complete shipping address");
    if (!/^\d{6}$/.test(String(address.pincode).trim())) return bad("Please enter a valid 6-digit pincode");

    await dbConnect();
    const [{ items: priced, subtotal, problems }, shippingSettings, pay, session] = await Promise.all([
      priceCart(items),
      getShippingSettings(),
      getRazorpayConfig(),
      getSession(),
    ]);
    if (problems.length) return bad(problems.join(" "));
    if (!priced.length) return bad("Your cart is empty");

    // Always checked against this customer here, so "first order only" / "once per customer" are enforced.
    const c = await applyCoupon(couponCode, subtotal, {
      userId: session?.sub,
      email: [customer.email, session?.email].filter(Boolean),
      phone: customer.phone,
    });
    if (couponCode && c.error) return bad(c.error);
    const discount = c.discount || 0;

    if (paymentMethod === "cod") {
      if (!pay.codEnabled) return bad("Cash on Delivery is not available");
      if (pay.codMaxOrder && subtotal > pay.codMaxOrder)
        return bad(`Cash on Delivery is available for orders up to ₹${pay.codMaxOrder}`);
    } else if (!pay.enabled || !pay.keyId || !pay.keySecret) {
      return bad("Online payment is not configured. Please choose Cash on Delivery.");
    }

    const totals = computeTotals({ subtotal, discount, shippingSettings, paymentMethod, codCharge: pay.codCharge });

    const order = await Order.create({
      orderNumber: await nextOrderNumber(),
      accessToken: crypto.randomBytes(16).toString("hex"),
      user: session?.sub || undefined,
      customer: { name: customer.name, email: customer.email.toLowerCase(), phone: customer.phone },
      shippingAddress: { ...address, name: customer.name, phone: customer.phone },
      items: priced.map(({ variantId, ...i }) => i),
      subtotal,
      discount,
      couponCode: discount ? c.coupon.code : undefined,
      ...totals,
      paymentMethod,
      paymentStatus: "pending",
      status: paymentMethod === "cod" ? "confirmed" : "pending",
      notes,
      history: [
        {
          status: paymentMethod === "cod" ? "confirmed" : "pending",
          note: paymentMethod === "cod" ? "Order placed (Cash on Delivery)" : "Awaiting online payment",
        },
      ],
    });

    // Save address to the customer's profile for faster checkout next time.
    if (session?.sub && body.saveAddress) {
      await User.updateOne(
        { _id: session.sub },
        { $set: { addresses: [{ ...address, name: customer.name, phone: customer.phone }], phone: customer.phone } }
      );
    }

    if (paymentMethod === "cod") {
      await finalizeOrderStock(order._id);
      invalidate("products");
      notify(order).catch((e) => console.error("[mail]", e));
      return json({ orderNumber: order.orderNumber, token: order.accessToken, cod: true });
    }

    const rzp = await createRazorpayOrder(
      { amount: order.total, receipt: order.orderNumber, notes: { orderNumber: order.orderNumber } },
      pay
    );
    order.razorpay = { orderId: rzp.id };
    await order.save();

    return json({
      orderId: String(order._id),
      orderNumber: order.orderNumber,
      token: order.accessToken,
      razorpay: { key: pay.keyId, orderId: rzp.id, amount: rzp.amount, currency: rzp.currency },
    });
  } catch (e) {
    return handleError(e);
  }
}

async function notify(order) {
  const o = order.toObject ? order.toObject() : order;
  sendMail({ to: o.customer.email, subject: `Order #${o.orderNumber} confirmed – Lebene`, html: orderEmailHtml(o) });
  const adminTo = await adminNotifyEmail();
  if (adminTo)
    sendMail({ to: adminTo, subject: `New order #${o.orderNumber} (₹${o.total})`, html: orderEmailHtml(o, "New order received") });
}
