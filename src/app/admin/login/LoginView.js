"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { KeyRound, Loader2, Lock, Mail, ShieldCheck, User } from "lucide-react";
import PasswordInput from "@/components/PasswordInput";

export default function LoginView() {
  const [setup, setSetup] = useState(null);
  const [form, setForm] = useState({ name: "", email: "", password: "", setupKey: "" });
  const [state, setState] = useState({});
  const [forgot, setForgot] = useState(false);
  const [next, setNext] = useState("/admin");

  useEffect(() => {
    // Only decides "first-time setup" vs "sign in". The sign-in form is shown right away and never
    // waits for this check, so a slow server or database can't leave the page stuck on a spinner.
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 10000);
    fetch("/api/auth/setup", { signal: ctrl.signal, cache: "no-store" })
      .then((r) => r.json())
      .then(setSetup)
      .catch(() => setSetup({ needsSetup: false }))
      .finally(() => clearTimeout(timer));
    const sp = new URLSearchParams(window.location.search);
    const n = sp.get("next");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (n && n.startsWith("/admin")) setNext(n);
  }, []);

  async function submit(e) {
    e.preventDefault();
    setState({ loading: true });
    let res;
    try {
      res = await fetch(forgot ? "/api/auth/forgot-password" : setup?.needsSetup ? "/api/auth/setup" : "/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(forgot ? { email: form.email } : { ...form, admin: true }),
      });
    } catch {
      return setState({ error: "Could not reach the server. Check your connection and try again." });
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return setState({ error: data.error || "Something went wrong" });
    if (forgot) return setState({ info: data.message });
    window.location.href = next;
  }

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const field = "w-full rounded-xl border border-slate-200 bg-white py-3 pr-4 pl-11 text-sm outline-none focus:border-navy focus:ring-4 focus:ring-navy/10";

  return (
    <div className="grid min-h-screen font-sans lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-navy-deep lg:block">
        <Image src="/Lifespan.png" alt="" fill priority sizes="50vw" className="object-cover object-right opacity-60" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-deep via-navy-deep/40 to-transparent" />
        <div className="absolute bottom-0 p-14 text-white">
          <p className="text-xs font-bold tracking-[0.3em] text-pink uppercase">Lebene Admin Studio</p>
          <h1 className="mt-4 font-serif text-5xl leading-tight font-bold">
            Manage your store,
            <br /> beautifully.
          </h1>
          <p className="mt-4 max-w-md text-white/70">Products, orders, payments, blogs, homepage and SEO — all from one place.</p>
        </div>
      </div>
      <div className="flex items-center justify-center bg-[#f5f7fb] p-6">
        <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl sm:p-10">
          <Image src="/logo.png" alt="Lebene" width={375} height={262} className="mx-auto h-20 w-auto" priority />
          <h2 className="mt-6 text-center font-serif text-2xl font-bold text-navy-deep">
            {setup?.needsSetup ? "Create your admin account" : forgot ? "Forgot password?" : "Welcome back"}
          </h2>
          <p className="mt-1 text-center text-sm text-slate-500">
            {setup?.needsSetup
              ? "First-time setup — this account will have full access."
              : forgot
                ? "We'll email you a link to set a new password."
                : "Sign in to the admin panel"}
          </p>
          {setup && setup.db === false && (
            <p className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-600">
              Database not connected. Set <b>MONGODB_URI</b> in <code>.env.local</code> and restart the server.
            </p>
          )}
          <form onSubmit={submit} className="mt-8 space-y-4">
            {setup?.needsSetup && (
              <div className="relative">
                <User className="absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input className={field} required placeholder="Your name" value={form.name} onChange={set("name")} />
              </div>
            )}
            <div className="relative">
              <Mail className="absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input className={field} type="email" required placeholder="Email address" value={form.email} onChange={set("email")} autoComplete="email" />
            </div>
            {!forgot && (
            <div className="relative">
              <Lock className="absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <PasswordInput
                className={field}
                required
                minLength={setup?.needsSetup ? 8 : 1}
                placeholder={setup?.needsSetup ? "Password (min 8 characters)" : "Password"}
                value={form.password}
                onChange={set("password")}
                autoComplete={setup?.needsSetup ? "new-password" : "current-password"}
              />
            </div>
            )}
            {!setup?.needsSetup && (
              <button
                type="button"
                onClick={() => {
                  setForgot(!forgot);
                  setState({});
                }}
                className="block text-sm font-semibold text-navy hover:text-pink"
              >
                {forgot ? "← Back to sign in" : "Forgot password?"}
              </button>
            )}
            {setup?.needsKey && (
              <div className="relative">
                <KeyRound className="absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input className={field} required placeholder="Setup key (ADMIN_SETUP_KEY)" value={form.setupKey} onChange={set("setupKey")} autoComplete="off" />
              </div>
            )}
            {state.error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-600">{state.error}</p>}
            {state.info && <p className="rounded-xl bg-green-50 p-3 text-sm text-green-700">{state.info}</p>}
            <button
              disabled={state.loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-navy to-blue py-3.5 font-semibold text-white shadow-lg shadow-navy/25 transition hover:from-pink hover:to-pink-dark disabled:opacity-60"
            >
              {state.loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
              {setup?.needsSetup ? "Create Admin & Continue" : forgot ? "Send Reset Link" : "Sign In"}
            </button>
          </form>
          <Link href="/" className="mt-6 block text-center text-sm text-slate-500 hover:text-pink">
            ← Back to store
          </Link>
        </div>
      </div>
    </div>
  );
}
