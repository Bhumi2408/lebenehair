"use client";

import { useState } from "react";
import { Send } from "lucide-react";

export default function ContactForm({ source = "website", dark = false, variant }) {
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "", website: "" });
  const [state, setState] = useState({ loading: false, msg: null, ok: false });
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setState({ loading: true });
    const res = await fetch("/api/enquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, source }),
    });
    const data = await res.json();
    setState({ loading: false, ok: res.ok, msg: data.message || data.error });
    if (res.ok) setForm({ name: "", email: "", phone: "", message: "", website: "" });
  }

  const inputCls = dark ? "input !border-white/15 !bg-white/10 !text-white placeholder:!text-white/50" : "input";

  if (variant === "pink") {
    const f = "w-full bg-white px-3 py-3 text-[15px] text-ink outline-none placeholder:text-neutral-400 focus:ring-2 focus:ring-blue";
    return (
      <form onSubmit={submit} className="space-y-3.5">
        <input className={f} placeholder="Name*" required value={form.name} onChange={set("name")} aria-label="Name" />
        <input className={f} type="tel" placeholder="Phone Number*" required value={form.phone} onChange={set("phone")} aria-label="Phone number" />
        <input className={f} type="email" placeholder="Email*" required value={form.email} onChange={set("email")} aria-label="Email" />
        <textarea className={`${f} min-h-[110px]`} placeholder="Message" value={form.message} onChange={set("message")} aria-label="Message" />
        <input className="hidden" tabIndex={-1} autoComplete="off" value={form.website} onChange={set("website")} aria-hidden="true" />
        <button disabled={state.loading} className="mt-2 w-full rounded-[3px] bg-[#333] py-3 font-serif text-[17px] font-semibold text-white italic transition hover:bg-blue disabled:opacity-60">
          {state.loading ? "Sending…" : "Submit"}
        </button>
        {state.msg && <p className={`text-sm font-semibold ${state.ok ? "text-white" : "text-yellow-200"}`}>{state.msg}</p>}
      </form>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <input className={inputCls} placeholder="Name *" required value={form.name} onChange={set("name")} aria-label="Name" />
        <input className={inputCls} type="email" placeholder="Email *" required value={form.email} onChange={set("email")} aria-label="Email" />
      </div>
      <input className={inputCls} placeholder="Phone" value={form.phone} onChange={set("phone")} aria-label="Phone" />
      <textarea className={`${inputCls} min-h-[130px]`} placeholder="Message" value={form.message} onChange={set("message")} aria-label="Message" />
      <input className="hidden" tabIndex={-1} autoComplete="off" value={form.website} onChange={set("website")} aria-hidden="true" />
      <button disabled={state.loading} className="btn-pink">
        <Send className="h-4 w-4" /> {state.loading ? "Sending…" : "Submit"}
      </button>
      {state.msg && <p className={`text-sm font-medium ${state.ok ? "text-green-600" : "text-red-500"}`}>{state.msg}</p>}
    </form>
  );
}
