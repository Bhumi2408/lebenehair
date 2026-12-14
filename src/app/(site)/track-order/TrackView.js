"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import OrderActions from "@/components/site/OrderActions";
import OrderDetails from "@/components/site/OrderDetails";

export default function TrackView() {
  const [form, setForm] = useState({ orderNumber: "", contact: "" });
  const [order, setOrder] = useState(null);
  const [contact, setContact] = useState("");
  const [state, setState] = useState({});

  async function submit(e) {
    e.preventDefault();
    setState({ loading: true });
    setOrder(null);
    const res = await fetch("/api/track-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setState({ error: data.error });
    if (data.order) {
      setOrder(data.order);
      setContact(form.contact);
    }
  }

  return (
    <div className="space-y-8">
      <form onSubmit={submit} className="rounded-3xl border border-line p-6 sm:p-8">
        <p className="text-muted">Enter your order number and the email or phone used during checkout.</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <input className="input" required placeholder="Order number (e.g. LB10001)" value={form.orderNumber} onChange={(e) => setForm({ ...form, orderNumber: e.target.value })} />
          <input className="input" required placeholder="Email or phone" value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} />
        </div>
        <button disabled={state.loading} className="btn-primary mt-5">
          <Search className="h-4 w-4" /> {state.loading ? "Searching…" : "Track Order"}
        </button>
        {state.error && <p className="mt-3 text-sm text-red-500">{state.error}</p>}
      </form>
      {order && (
        <div className="rounded-3xl border border-line p-6 sm:p-8">
          <div className="space-y-6">
            <OrderDetails order={order} />
            <OrderActions order={order} auth={{ contact }} onUpdate={(u) => u && setOrder(u)} />
          </div>
        </div>
      )}
    </div>
  );
}
