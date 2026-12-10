"use client";

import Image from "next/image";
import { Check, Package, Truck } from "lucide-react";
import { formatDate, formatPrice } from "@/lib/utils";

const STEPS = ["confirmed", "processing", "shipped", "delivered"];

export default function OrderDetails({ order }) {
  const idx = STEPS.indexOf(order.status);
  const cancelled = ["cancelled", "returned"].includes(order.status);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-muted">Order number</p>
          <p className="font-serif text-2xl font-bold text-navy">#{order.orderNumber}</p>
        </div>
        <div className="text-right text-sm">
          <p className="text-muted">Placed on {formatDate(order.createdAt)}</p>
          <p className="font-semibold capitalize">
            {order.paymentMethod === "cod" ? "Cash on Delivery" : "Online Payment"} ·{" "}
            <span className={order.paymentStatus === "paid" ? "text-green-600" : "text-orange-500"}>{order.paymentStatus}</span>
          </p>
        </div>
      </div>

      {cancelled ? (
        <p className="rounded-2xl bg-red-50 p-4 font-semibold text-red-600 capitalize">This order was {order.status}.</p>
      ) : (
        <ol className="grid grid-cols-4 gap-2">
          {STEPS.map((s, i) => (
            <li key={s} className="text-center">
              <span
                className={`mx-auto grid h-10 w-10 place-items-center rounded-full ${i <= idx ? "bg-pink text-white" : "bg-cream text-muted"}`}
              >
                {i <= idx ? <Check className="h-5 w-5" /> : i === 2 ? <Truck className="h-5 w-5" /> : <Package className="h-5 w-5" />}
              </span>
              <span className={`mt-2 block text-xs font-semibold capitalize sm:text-sm ${i <= idx ? "text-ink" : "text-muted"}`}>{s}</span>
            </li>
          ))}
        </ol>
      )}

      {order.trackingNumber && (
        <div className="rounded-2xl bg-navy/5 p-4 text-sm">
          <b>Tracking:</b> {order.courier} {order.trackingNumber}{" "}
          {order.trackingUrl && (
            <a href={order.trackingUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-pink underline">
              Track shipment →
            </a>
          )}
        </div>
      )}

      <ul className="divide-y divide-line rounded-2xl border border-line">
        {order.items.map((i, k) => (
          <li key={k} className="flex items-center gap-4 p-4">
            <span className="relative h-16 w-14 shrink-0 overflow-hidden rounded-xl bg-cream">
              {i.image && <Image src={i.image} alt="" fill sizes="56px" className="object-cover" />}
            </span>
            <span className="flex-1 text-sm">
              <span className="block font-semibold text-ink">{i.name}</span>
              <span className="text-muted">
                {i.variant ? `${i.variant} · ` : ""}Qty {i.qty}
              </span>
            </span>
            <span className="font-semibold">{formatPrice(i.total)}</span>
          </li>
        ))}
      </ul>

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="rounded-2xl bg-cream p-5 text-sm">
          <p className="mb-2 font-bold text-ink">Shipping to</p>
          <p>{order.shippingAddress?.name}</p>
          <p>
            {order.shippingAddress?.line1}
            {order.shippingAddress?.line2 ? `, ${order.shippingAddress.line2}` : ""}
          </p>
          <p>
            {order.shippingAddress?.city}, {order.shippingAddress?.state} {order.shippingAddress?.pincode}
          </p>
          <p>{order.shippingAddress?.phone}</p>
        </div>
        <div className="space-y-2 rounded-2xl bg-cream p-5 text-sm">
          <p className="flex justify-between">
            <span>Subtotal</span> <span>{formatPrice(order.subtotal)}</span>
          </p>
          {order.discount > 0 && (
            <p className="flex justify-between text-green-600">
              <span>Discount {order.couponCode ? `(${order.couponCode})` : ""}</span> <span>-{formatPrice(order.discount)}</span>
            </p>
          )}
          <p className="flex justify-between">
            <span>Shipping</span> <span>{order.shipping ? formatPrice(order.shipping) : "FREE"}</span>
          </p>
          {order.codCharge > 0 && (
            <p className="flex justify-between">
              <span>COD charges</span> <span>{formatPrice(order.codCharge)}</span>
            </p>
          )}
          {order.tax > 0 && (
            <p className="flex justify-between">
              <span>Tax</span> <span>{formatPrice(order.tax)}</span>
            </p>
          )}
          <p className="flex justify-between border-t border-line pt-2 text-base font-bold text-navy">
            <span>Total</span> <span>{formatPrice(order.total)}</span>
          </p>
        </div>
      </div>
    </div>
  );
}
