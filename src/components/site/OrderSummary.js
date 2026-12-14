"use client";

import { useState } from "react";
import { Loader2, Tag, X } from "lucide-react";
import { formatPrice } from "@/lib/utils";

export function CouponBox({ applied, error, note, onApply, onRemove }) {
  const [code, setCode] = useState("");
  if (applied)
    return (
      <div>
        <div className="flex items-center justify-between rounded-2xl border border-dashed border-pink bg-pink-soft px-4 py-3 text-sm">
          <span className="flex items-center gap-2 font-semibold text-pink">
            <Tag className="h-4 w-4" /> {applied} applied
          </span>
          <button type="button" onClick={onRemove} className="text-muted hover:text-red-500" aria-label="Remove coupon">
            <X className="h-4 w-4" />
          </button>
        </div>
        {note && <p className="mt-2 text-xs text-muted">{note}</p>}
      </div>
    );
  // Not a <form>: on the checkout page this box sits inside the checkout <form>, and a nested
  // form is invalid HTML – the browser drops it and "Apply" would submit the whole checkout instead.
  const apply = () => {
    if (code.trim()) onApply(code.trim().toUpperCase());
  };
  return (
    <div>
      <div className="flex gap-2">
        <input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              apply();
            }
          }}
          placeholder="Coupon code"
          className="input !py-2.5 uppercase"
          aria-label="Coupon code"
        />
        <button type="button" onClick={apply} className="btn-primary !px-5 !py-2.5 text-sm">
          Apply
        </button>
      </div>
      {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
    </div>
  );
}

function Row({ label, value, strong, accent }) {
  return (
    <div className={`flex items-center justify-between ${strong ? "text-lg font-bold text-ink" : "text-[15px]"}`}>
      <span className={strong ? "" : "text-muted"}>{label}</span>
      <span className={accent ? "font-semibold text-green-600" : strong ? "text-navy" : "font-semibold text-ink"}>{value}</span>
    </div>
  );
}

export function Totals({ quote, loading }) {
  if (!quote) return null;
  return (
    <div className="relative space-y-3">
      {loading && (
        <div className="absolute inset-0 grid place-items-center bg-white/60">
          <Loader2 className="h-5 w-5 animate-spin text-pink" />
        </div>
      )}
      <Row label="Subtotal" value={formatPrice(quote.subtotal)} />
      {quote.discount > 0 && <Row label={`Discount (${quote.couponApplied})`} value={`-${formatPrice(quote.discount)}`} accent />}
      <Row label="Shipping" value={quote.shipping ? formatPrice(quote.shipping) : "FREE"} accent={!quote.shipping} />
      {quote.codCharge > 0 && <Row label="COD charges" value={formatPrice(quote.codCharge)} />}
      {quote.tax > 0 && <Row label="Tax" value={formatPrice(quote.tax)} />}
      <div className="border-t border-line pt-3">
        <Row label="Total" value={formatPrice(quote.total)} strong />
      </div>
      {quote.freeAbove > 0 && quote.shipping > 0 && (
        <p className="text-xs text-muted">Add {formatPrice(quote.freeAbove - (quote.subtotal - quote.discount))} more for free shipping.</p>
      )}
    </div>
  );
}
