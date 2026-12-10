"use client";

import { useEffect, useState } from "react";
import { Printer } from "lucide-react";
import { api } from "@/components/admin/api";
import { formatPrice } from "@/lib/utils";

/* eslint-disable @next/next/no-img-element */

export default function Invoice({ id }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api(`/api/admin/orders/${id}`), api("/api/admin/settings/general")])
      .then(([o, g]) => setData({ order: o.item, store: g.value }))
      .catch((e) => setError(e.message));
  }, [id]);

  useEffect(() => {
    if (!data) return;
    const t = setTimeout(() => window.print(), 600);
    return () => clearTimeout(t);
  }, [data]);

  if (error) return <p className="p-10 text-center text-red-600">{error}</p>;
  if (!data) return <p className="p-10 text-center text-slate-500">Loading invoice…</p>;

  const { order: o, store: s } = data;
  const a = o.shippingAddress || {};
  const rows = [
    ["Subtotal", o.subtotal],
    o.discount ? [`Discount${o.couponCode ? ` (${o.couponCode})` : ""}`, -o.discount] : null,
    ["Shipping", o.shipping],
    o.codCharge ? ["COD charge", o.codCharge] : null,
    o.tax ? ["Tax", o.tax] : null,
  ].filter(Boolean);

  return (
    <div className="min-h-screen bg-slate-100 py-10 font-sans text-slate-800 print:bg-white print:py-0">
      <div className="mx-auto mb-4 flex max-w-3xl justify-end print:hidden">
        <button onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-xl bg-navy px-4 py-2.5 text-sm font-semibold text-white">
          <Printer className="h-4 w-4" /> Print / Save PDF
        </button>
      </div>
      <div className="mx-auto max-w-3xl bg-white p-10 shadow-sm print:max-w-none print:p-0 print:shadow-none">
        <div className="flex items-start justify-between gap-6 border-b border-slate-200 pb-6">
          <div>
            <img src={s.logo || "/logo.png"} alt={s.siteName} className="h-16 w-auto" />
            <p className="mt-3 max-w-xs text-xs leading-relaxed text-slate-500">
              {s.address}
              <br />
              {s.phoneDisplay} · {s.email}
            </p>
          </div>
          <div className="text-right">
            <h1 className="font-serif text-3xl font-bold text-navy">INVOICE</h1>
            <p className="mt-2 text-sm">
              <b>#{o.orderNumber}</b>
            </p>
            <p className="text-sm text-slate-500">{new Date(o.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</p>
            <p className="mt-1 text-xs text-slate-500 uppercase">
              {o.paymentMethod === "cod" ? "Cash on Delivery" : "Paid online"} · {o.paymentStatus}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6 py-6 text-sm">
          <div>
            <p className="text-xs font-bold tracking-wider text-slate-400 uppercase">Bill to</p>
            <p className="mt-1 font-semibold">{o.customer?.name}</p>
            <p className="text-slate-600">{o.customer?.email}</p>
            <p className="text-slate-600">{o.customer?.phone}</p>
          </div>
          <div>
            <p className="text-xs font-bold tracking-wider text-slate-400 uppercase">Ship to</p>
            <p className="mt-1 font-semibold">{a.name}</p>
            <p className="text-slate-600">
              {a.line1}
              {a.line2 ? `, ${a.line2}` : ""}
              <br />
              {a.city}, {a.state} – {a.pincode}
              <br />
              {a.phone}
            </p>
          </div>
        </div>

        <table className="w-full text-sm">
          <thead>
            <tr className="border-y border-slate-200 bg-slate-50 text-left text-xs tracking-wider text-slate-500 uppercase">
              <th className="px-3 py-2.5">Item</th>
              <th className="px-3 py-2.5 text-right">Price</th>
              <th className="px-3 py-2.5 text-right">Qty</th>
              <th className="px-3 py-2.5 text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {o.items.map((i, idx) => (
              <tr key={idx} className="border-b border-slate-100">
                <td className="px-3 py-3">
                  <p className="font-medium">{i.name}</p>
                  {(i.variant || i.sku) && <p className="text-xs text-slate-500">{[i.variant, i.sku].filter(Boolean).join(" · ")}</p>}
                </td>
                <td className="px-3 py-3 text-right">{formatPrice(i.price)}</td>
                <td className="px-3 py-3 text-right">{i.qty}</td>
                <td className="px-3 py-3 text-right font-medium">{formatPrice(i.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <dl className="mt-5 ml-auto w-full max-w-xs space-y-1.5 text-sm">
          {rows.map(([k, v]) => (
            <div key={k} className="flex justify-between text-slate-600">
              <dt>{k}</dt>
              <dd>{v < 0 ? `− ${formatPrice(-v)}` : v ? formatPrice(v) : "Free"}</dd>
            </div>
          ))}
          <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-navy">
            <dt>Grand total</dt>
            <dd>{formatPrice(o.total)}</dd>
          </div>
        </dl>

        <p className="mt-12 border-t border-slate-200 pt-5 text-center text-xs text-slate-400">
          Thank you for shopping with {s.siteName}! This is a computer-generated invoice.
        </p>
      </div>
    </div>
  );
}
