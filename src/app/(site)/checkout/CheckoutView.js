"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Banknote, CreditCard, Loader2, Lock, ShoppingBag } from "lucide-react";
import { useStore } from "@/components/site/StoreProvider";
import { useQuote } from "@/components/site/useQuote";
import { CouponBox, Totals } from "@/components/site/OrderSummary";
import { formatPrice } from "@/lib/utils";

const STATES = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh", "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir",
  "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya",
  "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura",
  "Uttar Pradesh", "Uttarakhand", "West Bengal",
];

function loadRazorpay() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

export default function CheckoutView() {
  const { cart, ready, clearCart, syncPrices } = useStore();
  const router = useRouter();
  const [coupon, setCoupon] = useState("");
  const [method, setMethod] = useState("razorpay");
  const [user, setUser] = useState(null);
  const [form, setForm] = useState({
    name: "", email: "", phone: "", line1: "", line2: "", city: "", state: "Delhi", pincode: "", notes: "",
  });
  const [saveAddress, setSaveAddress] = useState(true);
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState("");
  // Email / phone typed at checkout (debounced) – lets first-order coupons be checked for guests.
  const [contact, setContact] = useState({});
  useEffect(() => {
    const t = setTimeout(() => {
      const email = /^\S+@\S+\.\S+$/.test(form.email.trim()) ? form.email.trim() : "";
      const phone = form.phone.replace(/\D/g, "").length >= 10 ? form.phone : "";
      setContact((c) => (c.email === email && c.phone === phone ? c : { email, phone }));
    }, 600);
    return () => clearTimeout(t);
  }, [form.email, form.phone]);
  const { quote, loading } = useQuote(ready ? cart : [], coupon, method, contact);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCoupon(sessionStorage.getItem("lb_coupon") || "");
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then(({ user }) => {
        if (!user) return;
        setUser(user);
        const a = user.addresses?.[0] || {};
        setForm((f) => ({
          ...f,
          name: f.name || user.name || "",
          email: f.email || user.email || "",
          phone: f.phone || user.phone || a.phone || "",
          line1: a.line1 || f.line1,
          line2: a.line2 || f.line2,
          city: a.city || f.city,
          state: a.state || f.state,
          pincode: a.pincode || f.pincode,
        }));
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (quote?.items) syncPrices(quote.items);
    if (quote?.methods) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- server says the chosen method is unavailable
      if (method === "razorpay" && !quote.methods.razorpay && quote.methods.cod) setMethod("cod");
      if (method === "cod" && !quote.methods.cod && quote.methods.razorpay) setMethod("razorpay");
    }
  }, [quote, syncPrices, method]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function placeOrder(e) {
    e.preventDefault();
    setError("");
    setPlacing(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart.map((i) => ({ productId: i.productId, variantId: i.variantId, qty: i.qty })),
          couponCode: quote?.couponApplied || "",
          paymentMethod: method,
          customer: { name: form.name, email: form.email, phone: form.phone },
          address: { line1: form.line1, line2: form.line2, city: form.city, state: form.state, pincode: form.pincode, country: "India" },
          notes: form.notes,
          saveAddress: user && saveAddress,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not place order");

      const done = (orderNumber, token) => {
        clearCart();
        sessionStorage.removeItem("lb_coupon");
        router.push(`/order-success?order=${orderNumber}&token=${token}`);
      };

      if (data.cod) return done(data.orderNumber, data.token);

      const ok = await loadRazorpay();
      if (!ok) throw new Error("Could not load payment gateway. Check your connection.");
      const rzp = new window.Razorpay({
        key: data.razorpay.key,
        amount: data.razorpay.amount,
        currency: data.razorpay.currency,
        order_id: data.razorpay.orderId,
        name: "Lebene",
        description: `Order #${data.orderNumber}`,
        image: "/logo.png",
        prefill: { name: form.name, email: form.email, contact: form.phone },
        notes: { orderNumber: data.orderNumber },
        theme: { color: "#004996" },
        handler: async (resp) => {
          setPlacing(true);
          const v = await fetch("/api/payment/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ orderId: data.orderId, ...resp }),
          });
          const vd = await v.json();
          if (v.ok && vd.ok) done(vd.orderNumber, vd.token);
          else {
            setError(vd.error || "Payment verification failed");
            setPlacing(false);
          }
        },
        modal: {
          ondismiss: () => {
            setPlacing(false);
            setError("Payment was cancelled. You can try again.");
          },
        },
      });
      rzp.on("payment.failed", (r) => {
        fetch("/api/payment/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId: data.orderId, failed: true, reason: r?.error?.description }),
        });
        setError(r?.error?.description || "Payment failed. Please try again.");
      });
      rzp.open();
    } catch (err) {
      setError(err.message);
      setPlacing(false);
    }
  }

  if (!ready) return <div className="container-x min-h-[50vh]" />;
  if (!cart.length)
    return (
      <div className="container-x flex flex-col items-center pb-24 text-center">
        <ShoppingBag className="h-12 w-12 text-pink" />
        <p className="mt-4 text-lg">Your cart is empty.</p>
        <Link href="/shop" className="btn-primary mt-6">
          Shop Now
        </Link>
      </div>
    );

  const noMethods = quote?.methods && !quote.methods.razorpay && !quote.methods.cod;

  return (
    <form onSubmit={placeOrder} className="container-x grid gap-8 pb-20 lg:grid-cols-[1fr_420px]">
      <div className="space-y-6">
        {!user && (
          <p className="rounded-2xl bg-white p-4 text-sm">
            Returning customer?{" "}
            <Link href="/account?next=/checkout" className="font-semibold text-pink">
              Login
            </Link>{" "}
            for faster checkout & order tracking.
          </p>
        )}
        <section className="rounded-3xl bg-white p-6 sm:p-8">
          <h2 className="text-xl font-bold text-ink">Contact Information</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label">Full Name *</label>
              <input className="input" required value={form.name} onChange={set("name")} autoComplete="name" />
            </div>
            <div>
              <label className="label">Email *</label>
              <input className="input" type="email" required value={form.email} onChange={set("email")} autoComplete="email" />
            </div>
            <div>
              <label className="label">Phone *</label>
              <input className="input" type="tel" required pattern="[0-9+\-\s]{10,15}" value={form.phone} onChange={set("phone")} autoComplete="tel" />
            </div>
          </div>
        </section>

        <section className="rounded-3xl bg-white p-6 sm:p-8">
          <h2 className="text-xl font-bold text-ink">Shipping Address</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label">House no. / Street *</label>
              <input className="input" required value={form.line1} onChange={set("line1")} autoComplete="address-line1" />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Apartment, landmark (optional)</label>
              <input className="input" value={form.line2} onChange={set("line2")} autoComplete="address-line2" />
            </div>
            <div>
              <label className="label">City *</label>
              <input className="input" required value={form.city} onChange={set("city")} autoComplete="address-level2" />
            </div>
            <div>
              <label className="label">State *</label>
              <select className="input" required value={form.state} onChange={set("state")}>
                {STATES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Pincode *</label>
              <input className="input" required pattern="\d{6}" maxLength={6} value={form.pincode} onChange={set("pincode")} autoComplete="postal-code" />
            </div>
            <div>
              <label className="label">Country</label>
              <input className="input bg-cream" value="India" disabled />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Order notes (optional)</label>
              <textarea className="input min-h-[80px]" value={form.notes} onChange={set("notes")} placeholder="Notes about your order, e.g. delivery instructions" />
            </div>
          </div>
          {user && (
            <label className="mt-4 flex items-center gap-2 text-sm">
              <input type="checkbox" checked={saveAddress} onChange={(e) => setSaveAddress(e.target.checked)} className="accent-pink" />
              Save this address for next time
            </label>
          )}
        </section>

        <section className="rounded-3xl bg-white p-6 sm:p-8">
          <h2 className="text-xl font-bold text-ink">Payment Method</h2>
          <div className="mt-5 grid gap-3">
            {quote?.methods?.razorpay !== false && (
              <label className={`flex cursor-pointer items-center gap-4 rounded-2xl border-2 p-5 transition ${method === "razorpay" ? "border-navy bg-navy/5" : "border-line"}`}>
                <input type="radio" name="pm" checked={method === "razorpay"} onChange={() => setMethod("razorpay")} className="accent-navy" />
                <CreditCard className="h-6 w-6 text-navy" />
                <span>
                  <span className="block font-semibold text-ink">Pay Online (Razorpay)</span>
                  <span className="text-sm text-muted">UPI, Cards, Net Banking, Wallets</span>
                </span>
              </label>
            )}
            {quote?.methods?.cod && (
              <label className={`flex cursor-pointer items-center gap-4 rounded-2xl border-2 p-5 transition ${method === "cod" ? "border-navy bg-navy/5" : "border-line"}`}>
                <input type="radio" name="pm" checked={method === "cod"} onChange={() => setMethod("cod")} className="accent-navy" />
                <Banknote className="h-6 w-6 text-navy" />
                <span>
                  <span className="block font-semibold text-ink">Cash on Delivery</span>
                  <span className="text-sm text-muted">Pay when your order arrives</span>
                </span>
              </label>
            )}
            {noMethods && <p className="text-sm text-red-500">No payment method is available right now. Please contact us.</p>}
          </div>
        </section>
      </div>

      <aside className="h-fit space-y-6 rounded-3xl bg-white p-6 sm:p-8 lg:sticky lg:top-28">
        <h2 className="text-xl font-bold text-ink">Your Order</h2>
        <ul className="max-h-72 space-y-4 overflow-y-auto pr-1">
          {cart.map((i) => (
            <li key={i.key} className="flex items-center gap-3">
              <span className="relative h-16 w-14 shrink-0 overflow-hidden rounded-xl bg-cream">
                {i.image && <Image src={i.image} alt="" fill sizes="56px" className="object-cover" />}
                <span className="absolute top-0 right-0 grid h-5 min-w-5 place-items-center rounded-bl-lg bg-navy px-1 text-[10px] font-bold text-white">
                  {i.qty}
                </span>
              </span>
              <span className="flex-1 text-sm">
                <span className="line-clamp-1 font-semibold text-ink">{i.name}</span>
                {i.variantLabel && <span className="text-xs text-muted">{i.variantLabel}</span>}
              </span>
              <span className="text-sm font-semibold">{formatPrice(i.price * i.qty)}</span>
            </li>
          ))}
        </ul>
        <CouponBox applied={quote?.couponApplied} error={quote?.couponError} note={quote?.couponNote} onApply={setCoupon} onRemove={() => setCoupon("")} />
        <Totals quote={quote} loading={loading} />
        {quote?.problems?.length > 0 && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-600">{quote.problems.join(" ")}</p>}
        {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-600">{error}</p>}
        <button disabled={placing || loading || noMethods || quote?.problems?.length > 0} className="btn-pink w-full !py-4 text-base">
          {placing ? <Loader2 className="h-5 w-5 animate-spin" /> : <Lock className="h-4 w-4" />}
          {method === "cod" ? "Place Order" : `Pay ${quote ? formatPrice(quote.total) : ""}`}
        </button>
        <p className="text-center text-xs text-muted">
          By placing your order you agree to our{" "}
          <Link href="/terms-conditions" className="underline">
            Terms
          </Link>{" "}
          &{" "}
          <Link href="/refund_returns" className="underline">
            Refund Policy
          </Link>
          .
        </p>
      </aside>
    </form>
  );
}
