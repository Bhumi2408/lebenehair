"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Inbox, Loader2, Search, Trash2, X } from "lucide-react";
import PasswordInput from "@/components/PasswordInput";

export function PageHeader({ title, subtitle, back, actions }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        {back && (
          <Link href={back} className="mb-2 inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-pink">
            <ChevronLeft className="h-4 w-4" /> Back
          </Link>
        )}
        <h1 className="font-serif text-3xl font-bold text-navy-deep">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ title, subtitle, actions, children, className = "", padded = true }) {
  return (
    <section className={`rounded-2xl border border-slate-200/70 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)] ${className}`}>
      {(title || actions) && (
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-6 py-4">
          <div>
            {title && <h2 className="text-[15px] font-bold text-navy-deep">{title}</h2>}
            {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
          </div>
          {actions}
        </div>
      )}
      <div className={padded ? "p-6" : ""}>{children}</div>
    </section>
  );
}

const BTN = {
  primary: "bg-navy text-white hover:bg-navy-dark shadow-sm shadow-navy/20",
  pink: "bg-pink text-white hover:bg-pink-dark shadow-sm shadow-pink/20",
  outline: "border border-slate-200 bg-white text-slate-700 hover:border-navy hover:text-navy",
  ghost: "text-slate-600 hover:bg-slate-100",
  danger: "bg-red-50 text-red-600 hover:bg-red-600 hover:text-white",
};

export function Button({ variant = "primary", size = "md", loading, className = "", children, href, ...props }) {
  const cls = `inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
    size === "sm" ? "px-3 py-1.5 text-xs" : "px-4 py-2.5 text-sm"
  } ${BTN[variant]} ${className}`;
  if (href)
    return (
      <Link href={href} className={cls} {...props}>
        {children}
      </Link>
    );
  return (
    <button className={cls} disabled={loading || props.disabled} {...props}>
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}

export function Field({ label, hint, children, className = "", required }) {
  return (
    <label className={`block ${className}`}>
      {label && (
        <span className="mb-1.5 block text-[13px] font-semibold text-slate-700">
          {label} {required && <span className="text-pink">*</span>}
        </span>
      )}
      {children}
      {hint && <span className="mt-1 block text-xs text-slate-400">{hint}</span>}
    </label>
  );
}

const inputCls =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-navy focus:ring-4 focus:ring-navy/10 disabled:bg-slate-50";

export function Input({ className = "", ...props }) {
  return <input className={`${inputCls} ${className}`} {...props} />;
}

/** Password field with a show / hide (eye) button. */
export function PasswordField({ className = "", ...props }) {
  return <PasswordInput className={`${inputCls} ${className}`} {...props} />;
}

export function Textarea({ className = "", rows = 4, ...props }) {
  return <textarea rows={rows} className={`${inputCls} ${className}`} {...props} />;
}

export function Select({ className = "", children, ...props }) {
  return (
    <select className={`${inputCls} ${className}`} {...props}>
      {children}
    </select>
  );
}

export function Toggle({ checked, onChange, label, description }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4">
      {(label || description) && (
        <span>
          {label && <span className="block text-sm font-semibold text-slate-700">{label}</span>}
          {description && <span className="block text-xs text-slate-400">{description}</span>}
        </span>
      )}
      <button
        type="button"
        role="switch"
        aria-checked={!!checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${checked ? "bg-pink" : "bg-slate-200"}`}
      >
        <span className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition ${checked ? "translate-x-5" : ""}`} />
      </button>
    </label>
  );
}

const BADGE = {
  green: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  red: "bg-red-50 text-red-700 ring-red-600/20",
  yellow: "bg-amber-50 text-amber-700 ring-amber-600/20",
  blue: "bg-blue-50 text-blue-700 ring-blue-600/20",
  pink: "bg-pink-soft text-pink ring-pink/20",
  gray: "bg-slate-100 text-slate-600 ring-slate-500/20",
  purple: "bg-violet-50 text-violet-700 ring-violet-600/20",
};

export function Badge({ color = "gray", children }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ring-1 ring-inset ${BADGE[color]}`}>
      {children}
    </span>
  );
}

export const STATUS_COLORS = {
  pending: "yellow",
  confirmed: "blue",
  processing: "purple",
  shipped: "pink",
  delivered: "green",
  cancelled: "red",
  returned: "gray",
  paid: "green",
  failed: "red",
  refunded: "gray",
  published: "green",
  draft: "gray",
  approved: "green",
  rejected: "red",
  new: "pink",
  read: "gray",
  replied: "green",
};

export function StatusBadge({ status }) {
  return <Badge color={STATUS_COLORS[status] || "gray"}>{status}</Badge>;
}

export function Modal({ open, onClose, title, children, footer, size = "max-w-2xl" }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-navy-deep/60 p-4 backdrop-blur-sm sm:p-8" onMouseDown={onClose}>
      <div className={`w-full ${size} animate-fade-up rounded-3xl bg-white shadow-2xl`} onMouseDown={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h3 className="font-serif text-xl font-bold text-navy-deep">{title}</h3>
          <button onClick={onClose} className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="max-h-[70vh] overflow-y-auto p-6">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-slate-100 px-6 py-4">{footer}</div>}
      </div>
    </div>
  );
}

export function ConfirmDelete({ onConfirm, label = "Delete", small = true, message = "Are you sure? This cannot be undone." }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`inline-flex items-center gap-1.5 rounded-lg text-red-500 transition hover:bg-red-50 ${small ? "p-2" : "px-3 py-2 text-sm font-semibold"}`}
        title={label}
        aria-label={label}
      >
        <Trash2 className="h-4 w-4" /> {!small && label}
      </button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Please confirm"
        size="max-w-md"
        footer={
          <>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              loading={loading}
              onClick={async () => {
                setLoading(true);
                try {
                  await onConfirm();
                } finally {
                  setLoading(false);
                  setOpen(false);
                }
              }}
            >
              {label}
            </Button>
          </>
        }
      >
        <p className="text-slate-600">{message}</p>
      </Modal>
    </>
  );
}

export function SearchBox({ value, onChange, placeholder = "Search…" }) {
  const [v, setV] = useState(value || "");
  useEffect(() => {
    const t = setTimeout(() => v !== value && onChange(v), 350);
    return () => clearTimeout(t);
  }, [v, value, onChange]);
  return (
    <div className="relative">
      <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
      <input value={v} onChange={(e) => setV(e.target.value)} placeholder={placeholder} className={`${inputCls} w-64 pl-9`} />
    </div>
  );
}

export function Pager({ page, pages, onChange, total }) {
  if (!pages || pages <= 1) return total ? <p className="px-6 py-4 text-xs text-slate-400">{total} item(s)</p> : null;
  return (
    <div className="flex items-center justify-between border-t border-slate-100 px-6 py-4 text-sm">
      <span className="text-slate-500">
        Page {page} of {pages} · {total} items
      </span>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onChange(page - 1)}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <Button variant="outline" size="sm" disabled={page >= pages} onClick={() => onChange(page + 1)}>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

export function Empty({ title = "Nothing here yet", text, action }) {
  return (
    <div className="flex flex-col items-center px-6 py-16 text-center">
      <span className="grid h-16 w-16 place-items-center rounded-2xl bg-pink-soft text-pink">
        <Inbox className="h-7 w-7" />
      </span>
      <p className="mt-4 font-semibold text-slate-800">{title}</p>
      {text && <p className="mt-1 max-w-sm text-sm text-slate-500">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Spinner({ className = "" }) {
  return (
    <div className={`flex justify-center py-16 ${className}`}>
      <Loader2 className="h-7 w-7 animate-spin text-pink" />
    </div>
  );
}

export function Table({ head = [], children }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-slate-100 bg-slate-50/60 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
            {head.map((h, i) => (
              <th key={i} className={`px-6 py-3 ${h?.className || ""}`}>
                {h?.label ?? h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">{children}</tbody>
      </table>
    </div>
  );
}

export function Tabs({ tabs, active, onChange }) {
  return (
    <div className="no-scrollbar mb-6 flex gap-1 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-1.5">
      {tabs.map((t) => {
        const key = t.key || t;
        return (
          <button
            key={key}
            type="button"
            onClick={() => onChange(key)}
            className={`shrink-0 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              active === key ? "bg-navy text-white shadow" : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            {t.label || t}
          </button>
        );
      })}
    </div>
  );
}
