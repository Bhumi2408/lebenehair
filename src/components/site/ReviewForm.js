"use client";

import { useState } from "react";
import { Star } from "lucide-react";

export default function ReviewForm({ productId }) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [form, setForm] = useState({ name: "", email: "", comment: "" });
  const [state, setState] = useState({});

  async function submit(e) {
    e.preventDefault();
    if (!rating) return setState({ msg: "Please select a rating", ok: false });
    setState({ loading: true });
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, rating, productId }),
    });
    const data = await res.json();
    setState({ ok: res.ok, msg: data.message || data.error });
    if (res.ok) {
      setForm({ name: "", email: "", comment: "" });
      setRating(0);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-3xl border border-line p-6">
      <h3 className="text-xl font-bold text-ink">Write a review</h3>
      <div>
        <p className="label">Your rating *</p>
        <div className="flex gap-1" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((i) => (
            <button type="button" key={i} onClick={() => setRating(i)} onMouseEnter={() => setHover(i)} aria-label={`${i} star`}>
              <Star className={`h-7 w-7 ${(hover || rating) >= i ? "fill-gold text-gold" : "text-neutral-300"}`} />
            </button>
          ))}
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <input className="input" required placeholder="Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input className="input" type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      </div>
      <textarea
        className="input min-h-[110px]"
        placeholder="Your review"
        value={form.comment}
        onChange={(e) => setForm({ ...form, comment: e.target.value })}
      />
      <button disabled={state.loading} className="btn-primary">
        {state.loading ? "Submitting…" : "Submit Review"}
      </button>
      {state.msg && <p className={`text-sm font-medium ${state.ok ? "text-green-600" : "text-red-500"}`}>{state.msg}</p>}
    </form>
  );
}
