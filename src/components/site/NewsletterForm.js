"use client";

import { useState } from "react";

export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState(null);
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();
    setLoading(false);
    setMsg({ ok: res.ok, text: data.message || data.error });
    if (res.ok) setEmail("");
  }

  return (
    <form onSubmit={submit} className="w-full md:max-w-md">
      <div className="flex rounded-full bg-white p-1.5">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Your email address"
          className="min-w-0 flex-1 bg-transparent px-4 text-ink outline-none"
          aria-label="Email address"
        />
        <button disabled={loading} className="btn-pink !py-3 text-sm">
          {loading ? "…" : "Subscribe"}
        </button>
      </div>
      {msg && <p className={`mt-2 pl-4 text-sm ${msg.ok ? "text-green-400" : "text-red-400"}`}>{msg.text}</p>}
    </form>
  );
}
