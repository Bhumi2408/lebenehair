"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { LogOut, MapPin, Package, User } from "lucide-react";
import GoogleIcon from "@/components/site/GoogleIcon";
import PasswordInput from "@/components/PasswordInput";
import OrderActions from "@/components/site/OrderActions";
import OrderDetails from "@/components/site/OrderDetails";
import { AUTH_ERRORS, formatDate, formatPrice } from "@/lib/utils";

function AuthForms({ onDone }) {
  // AuthForms only renders in the browser (after /api/auth/me), so reading the URL here is safe.
  const params = typeof window === "undefined" ? new URLSearchParams() : new URLSearchParams(window.location.search);
  const [mode, setMode] = useState(params.get("forgot") ? "forgot" : "login");
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [state, setState] = useState(() => ({ error: AUTH_ERRORS[params.get("authError")] }));
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const next = params.get("next");
  const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : "";

  async function submit(e) {
    e.preventDefault();
    setState({ loading: true });
    const forgot = mode === "forgot";
    const res = await fetch(forgot ? "/api/auth/forgot-password" : `/api/auth/${mode}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(forgot ? { email: form.email } : form),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return setState({ error: data.error || "Something went wrong" });
    if (forgot) return setState({ info: data.message });
    if (safeNext) window.location.href = safeNext;
    else onDone();
  }

  if (mode === "forgot")
    return (
      <div className="mx-auto max-w-md rounded-3xl border border-line p-6 sm:p-10">
        <h2 className="font-serif text-2xl font-bold text-ink">Forgot password?</h2>
        <p className="mt-1 text-sm text-muted">Enter your account email and we&apos;ll send you a link to set a new password.</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <input className="input" type="email" required placeholder="Email address" value={form.email} onChange={set("email")} autoComplete="email" />
          {state.error && <p className="text-sm text-red-500">{state.error}</p>}
          {state.info && <p className="rounded-xl bg-green-50 p-3 text-sm text-green-700">{state.info}</p>}
          <button disabled={state.loading} className="btn-primary w-full">
            {state.loading ? "Sending…" : "Send Reset Link"}
          </button>
        </form>
        <button
          type="button"
          onClick={() => {
            setMode("login");
            setState({});
          }}
          className="mt-5 text-sm font-semibold text-navy hover:text-pink"
        >
          ← Back to login
        </button>
      </div>
    );

  return (
    <div className="mx-auto max-w-md rounded-3xl border border-line p-6 sm:p-10">
      <a href={`/api/auth/google?next=${encodeURIComponent(safeNext || "/account")}`} className="btn-outline w-full border-line! text-ink! hover:bg-cream!">
        <GoogleIcon /> Continue with Google
      </a>
      <p className="my-6 flex items-center gap-3 text-xs text-muted before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">or use email</p>
      <div className="mb-8 grid grid-cols-2 rounded-full bg-cream p-1">
        {["login", "register"].map((m) => (
          <button
            key={m}
            onClick={() => {
              setMode(m);
              setState({});
            }}
            className={`rounded-full py-2.5 text-sm font-semibold capitalize transition ${mode === m ? "bg-navy text-white" : "text-ink"}`}
          >
            {m}
          </button>
        ))}
      </div>
      <form onSubmit={submit} className="space-y-4">
        {mode === "register" && (
          <>
            <input className="input" required placeholder="Full name" value={form.name} onChange={set("name")} autoComplete="name" />
            <input className="input" placeholder="Phone" value={form.phone} onChange={set("phone")} autoComplete="tel" />
          </>
        )}
        <input className="input" type="email" required placeholder="Email address" value={form.email} onChange={set("email")} autoComplete="email" />
        <PasswordInput
          className="input"
          required
          minLength={6}
          placeholder="Password"
          value={form.password}
          onChange={set("password")}
          autoComplete={mode === "login" ? "current-password" : "new-password"}
        />
        {mode === "login" && (
          <button
            type="button"
            onClick={() => {
              setMode("forgot");
              setState({});
            }}
            className="-mt-1 block text-sm font-semibold text-navy hover:text-pink"
          >
            Forgot password?
          </button>
        )}
        {state.error && <p className="text-sm text-red-500">{state.error}</p>}
        <button disabled={state.loading} className="btn-primary w-full">
          {state.loading ? "Please wait…" : mode === "login" ? "Login" : "Create Account"}
        </button>
      </form>
    </div>
  );
}

export default function AccountView() {
  const [user, setUser] = useState(undefined);
  const [orders, setOrders] = useState([]);
  const [tab, setTab] = useState("orders");
  const [open, setOpen] = useState(null);
  const [profile, setProfile] = useState({});
  const [msg, setMsg] = useState(null);

  const load = useCallback(async () => {
    const { user } = await fetch("/api/auth/me").then((r) => r.json());
    setUser(user || null);
    if (user) {
      const a = user.addresses?.[0] || {};
      setProfile({ name: user.name, phone: user.phone || "", ...a, currentPassword: "", newPassword: "" });
      const d = await fetch("/api/account/orders").then((r) => r.json());
      setOrders(d.orders || []);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
  }

  async function saveProfile(e) {
    e.preventDefault();
    const { name, phone, line1, line2, city, state, pincode, currentPassword, newPassword } = profile;
    const res = await fetch("/api/account/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, phone, address: { name, phone, line1, line2, city, state, pincode }, currentPassword, newPassword }),
    });
    const data = await res.json();
    setMsg({ ok: res.ok, text: res.ok ? "Saved successfully" : data.error });
  }

  if (user === undefined) return <div className="container-x min-h-[40vh] py-14" />;
  if (!user)
    return (
      <div className="container-x py-14">
        <AuthForms onDone={load} />
      </div>
    );

  const set = (k) => (e) => setProfile({ ...profile, [k]: e.target.value });
  const tabs = [
    ["orders", "My Orders", Package],
    ["profile", "Profile & Address", User],
  ];

  return (
    <div className="container-x grid gap-10 py-14 lg:grid-cols-[260px_1fr]">
      <aside className="h-fit rounded-3xl bg-cream p-6">
        <p className="font-serif text-xl font-bold text-ink">Hi, {user.name?.split(" ")[0]} 👋</p>
        <p className="text-sm text-muted">{user.email}</p>
        <nav className="mt-6 space-y-1">
          {tabs.map(([k, l, Icon]) => (
            <button
              key={k}
              onClick={() => setTab(k)}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold ${tab === k ? "bg-navy text-white" : "hover:bg-white"}`}
            >
              <Icon className="h-4 w-4" /> {l}
            </button>
          ))}
          {(user.role === "admin" || user.role === "manager") && (
            <Link href="/admin" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-pink hover:bg-white">
              Admin Panel →
            </Link>
          )}
          <button onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold text-red-500 hover:bg-white">
            <LogOut className="h-4 w-4" /> Logout
          </button>
        </nav>
      </aside>

      <div>
        {tab === "orders" && (
          <div>
            <h2 className="font-serif text-2xl font-bold text-ink">My Orders</h2>
            {orders.length === 0 ? (
              <div className="mt-6 rounded-3xl bg-cream p-10 text-center">
                <p className="text-muted">You haven&apos;t placed any orders yet.</p>
                <Link href="/shop" className="btn-primary mt-5">
                  Start Shopping
                </Link>
              </div>
            ) : (
              <ul className="mt-6 space-y-4">
                {orders.map((o) => (
                  <li key={o._id} className="rounded-3xl border border-line">
                    <button onClick={() => setOpen(open === o._id ? null : o._id)} className="flex w-full flex-wrap items-center justify-between gap-3 p-5 text-left">
                      <span>
                        <span className="block font-bold text-navy">#{o.orderNumber}</span>
                        <span className="text-sm text-muted">
                          {formatDate(o.createdAt)} · {o.items.length} item(s)
                        </span>
                      </span>
                      <span className="flex items-center gap-3">
                        {o.returnRequest?.status === "pending" && (
                          <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">Request under review</span>
                        )}
                        <span className="rounded-full bg-pink-soft px-3 py-1 text-xs font-bold text-pink capitalize">{o.status}</span>
                        <span className="font-bold">{formatPrice(o.total)}</span>
                      </span>
                    </button>
                    {open === o._id && (
                      <div className="border-t border-line p-5">
                        <div className="space-y-6">
                          <OrderDetails order={{ ...o, shippingAddress: o.shippingAddress || {} }} />
                          <OrderActions order={o} onUpdate={(u) => u && setOrders((list) => list.map((x) => (x._id === u._id ? u : x)))} />
                        </div>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {tab === "profile" && (
          <form onSubmit={saveProfile} className="space-y-6">
            <h2 className="font-serif text-2xl font-bold text-ink">Profile & Address</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Name</label>
                <input className="input" value={profile.name || ""} onChange={set("name")} />
              </div>
              <div>
                <label className="label">Phone</label>
                <input className="input" value={profile.phone || ""} onChange={set("phone")} />
              </div>
            </div>
            <h3 className="flex items-center gap-2 text-lg font-bold">
              <MapPin className="h-5 w-5 text-pink" /> Default Address
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <input className="input sm:col-span-2" placeholder="House no. / Street" value={profile.line1 || ""} onChange={set("line1")} />
              <input className="input sm:col-span-2" placeholder="Apartment, landmark" value={profile.line2 || ""} onChange={set("line2")} />
              <input className="input" placeholder="City" value={profile.city || ""} onChange={set("city")} />
              <input className="input" placeholder="State" value={profile.state || ""} onChange={set("state")} />
              <input className="input" placeholder="Pincode" value={profile.pincode || ""} onChange={set("pincode")} />
            </div>
            <h3 className="text-lg font-bold">Change Password</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <PasswordInput className="input" placeholder="Current password" value={profile.currentPassword} onChange={set("currentPassword")} />
              <PasswordInput className="input" placeholder="New password" value={profile.newPassword} onChange={set("newPassword")} />
            </div>
            <button className="btn-primary">Save Changes</button>
            {msg && <p className={`text-sm ${msg.ok ? "text-green-600" : "text-red-500"}`}>{msg.text}</p>}
          </form>
        )}
      </div>
    </div>
  );
}
