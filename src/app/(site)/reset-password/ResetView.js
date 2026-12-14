"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import PasswordInput from "@/components/PasswordInput";

export default function ResetView() {
  const sp = useSearchParams();
  const token = sp.get("token") || "";
  const email = sp.get("email") || "";
  const [form, setForm] = useState({ password: "", confirm: "" });
  const [state, setState] = useState({});

  async function submit(e) {
    e.preventDefault();
    if (form.password !== form.confirm) return setState({ error: "Passwords do not match" });
    setState({ loading: true });
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, token, password: form.password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return setState({ error: data.error || "Could not reset the password" });
      setState({ done: true, admin: data.admin });
    } catch {
      setState({ error: "Network error. Please try again." });
    }
  }

  if (!token || !email)
    return (
      <div className="mx-auto max-w-md rounded-3xl border border-line p-8 text-center">
        <p className="text-muted">This reset link is incomplete. Please request a new one.</p>
        <Link href="/account?forgot=1" className="btn-primary mt-5">
          Request a new link
        </Link>
      </div>
    );

  if (state.done)
    return (
      <div className="mx-auto max-w-md rounded-3xl border border-line p-8 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-green-500" />
        <p className="mt-4 font-serif text-2xl font-bold text-ink">Password updated</p>
        <p className="mt-2 text-muted">You can now log in with your new password.</p>
        <Link href={state.admin ? "/admin/login" : "/account"} className="btn-primary mt-6">
          Go to Login
        </Link>
      </div>
    );

  return (
    <form onSubmit={submit} className="mx-auto max-w-md space-y-4 rounded-3xl border border-line p-6 sm:p-10">
      <p className="text-sm text-muted">
        Choose a new password for <b className="text-ink">{email}</b>
      </p>
      <PasswordInput
        className="input"
        required
        minLength={6}
        placeholder="New password"
        autoComplete="new-password"
        value={form.password}
        onChange={(e) => setForm({ ...form, password: e.target.value })}
      />
      <PasswordInput
        className="input"
        required
        minLength={6}
        placeholder="Confirm new password"
        autoComplete="new-password"
        value={form.confirm}
        onChange={(e) => setForm({ ...form, confirm: e.target.value })}
      />
      {state.error && <p className="text-sm text-red-500">{state.error}</p>}
      <button disabled={state.loading} className="btn-primary w-full">
        {state.loading ? "Please wait…" : "Set New Password"}
      </button>
    </form>
  );
}
