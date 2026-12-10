"use client";

import Link from "next/link";
import { useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  IndianRupee,
  MessageSquareQuote,
  Package,
  Plus,
  ShoppingCart,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import { api, useApi } from "@/components/admin/api";
import { Button, Card, Empty, PageHeader, Spinner, StatusBadge, Table } from "@/components/admin/ui";
import { useToast } from "@/components/admin/Toast";
import { formatDate, formatPrice, formatPriceShort } from "@/lib/utils";

/* eslint-disable @next/next/no-img-element */

function Stat({ icon: Icon, label, value, sub, tone = "navy", href }) {
  const tones = {
    navy: "from-navy to-blue",
    pink: "from-pink to-pink-dark",
    green: "from-emerald-500 to-emerald-600",
    amber: "from-amber-400 to-orange-500",
  };
  const body = (
    <div className="group relative overflow-hidden rounded-2xl border border-slate-200/70 bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">{label}</p>
          <p className="mt-2 font-serif text-3xl font-bold text-navy-deep">{value}</p>
          {sub && <p className="mt-1 text-xs text-slate-500">{sub}</p>}
        </div>
        <span className={`grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br text-white shadow-lg ${tones[tone]}`}>
          <Icon className="h-5 w-5" />
        </span>
      </div>
      {href && <ArrowUpRight className="absolute right-4 bottom-4 h-4 w-4 text-slate-300 transition group-hover:text-pink" />}
    </div>
  );
  return href ? <Link href={href}>{body}</Link> : body;
}

function RevenueChart({ series = [] }) {
  const [hover, setHover] = useState(null);
  const max = Math.max(...series.map((s) => s.revenue), 1);
  return (
    <div className="relative">
      <div className="flex h-56 items-end gap-1.5">
        {series.map((s, i) => (
          <div
            key={s.date}
            className="group relative flex h-full flex-1 items-end"
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
          >
            <div
              className={`w-full rounded-t-md transition-all ${hover === i ? "bg-pink" : "bg-gradient-to-t from-navy to-blue/70"}`}
              style={{ height: `${Math.max((s.revenue / max) * 100, s.revenue ? 4 : 1.5)}%` }}
            />
            {hover === i && (
              <div className="absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 rounded-xl bg-navy-deep px-3 py-2 text-xs whitespace-nowrap text-white shadow-xl">
                <p className="font-bold">{formatPrice(s.revenue)}</p>
                <p className="text-white/60">
                  {s.orders} orders · {formatDate(s.date, { day: "numeric", month: "short" })}
                </p>
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="mt-2 flex justify-between text-[10px] text-slate-400">
        <span>{series[0] && formatDate(series[0].date, { day: "numeric", month: "short" })}</span>
        <span>Today</span>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { data, loading, reload } = useApi("/api/admin/dashboard");
  const [importing, setImporting] = useState(false);
  const toast = useToast();

  async function importDemo() {
    setImporting(true);
    try {
      const r = await api("/api/admin/demo", { method: "POST" });
      toast(`Demo content imported (${r.created} products)`);
      reload();
    } catch (e) {
      toast(e.message, "error");
    }
    setImporting(false);
  }

  if (loading && !data) return <Spinner />;
  const d = data || {};
  const last30 = (d.series || []).reduce((s, x) => s + x.revenue, 0);

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle="Here's what's happening with your store."
        actions={
          <>
            <Button variant="outline" href="/admin/orders">
              View Orders
            </Button>
            <Button href="/admin/products/new">
              <Plus className="h-4 w-4" /> Add Product
            </Button>
          </>
        }
      />

      {d.products === 0 && (
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-gradient-to-r from-navy-deep to-navy p-7 text-white">
          <div>
            <p className="flex items-center gap-2 font-serif text-2xl font-bold">
              <Sparkles className="h-6 w-6 text-pink" /> Welcome to your store!
            </p>
            <p className="mt-1 text-white/70">
              Import the demo catalogue (categories, 39 products, blogs and a WELCOME10 coupon) to see the store in action. You can edit or delete it any time.
            </p>
          </div>
          <Button variant="pink" loading={importing} onClick={importDemo}>
            Import Demo Content
          </Button>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon={IndianRupee} label="Total Revenue" value={formatPriceShort(d.revenue)} sub={`${d.paidOrders || 0} successful orders`} tone="navy" />
        <Stat icon={ShoppingCart} label="Today" value={formatPriceShort(d.todayRevenue)} sub={`${d.todayOrders || 0} orders today`} tone="pink" />
        <Stat icon={Package} label="Pending Orders" value={d.pendingOrders || 0} sub={`${d.orders || 0} orders overall`} tone="amber" href="/admin/orders?status=pending" />
        <Stat icon={Users} label="Customers" value={d.customers || 0} sub={`${d.products || 0} products · ${d.categories || 0} categories`} tone="green" href="/admin/customers" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Card title="Revenue — last 30 days" subtitle={formatPrice(last30)}>
          <RevenueChart series={d.series} />
        </Card>
        <Card title="Needs attention">
          <ul className="space-y-3">
            {[
              { href: "/admin/orders?status=pending", icon: ShoppingCart, label: "Orders awaiting action", n: d.pendingOrders },
              { href: "/admin/reviews?status=pending", icon: Star, label: "Reviews to approve", n: d.pendingReviews },
              { href: "/admin/enquiries?status=new", icon: MessageSquareQuote, label: "New enquiries", n: d.newEnquiries },
              { href: "/admin/products?stock=out", icon: AlertTriangle, label: "Out of stock products", n: d.outOfStock },
            ].map((x) => (
              <li key={x.label}>
                <Link href={x.href} className="flex items-center justify-between rounded-xl border border-slate-100 p-3.5 transition hover:border-pink hover:bg-pink-soft/40">
                  <span className="flex items-center gap-3 text-sm font-medium">
                    <x.icon className="h-4 w-4 text-pink" /> {x.label}
                  </span>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${x.n ? "bg-pink text-white" : "bg-slate-100 text-slate-500"}`}>{x.n || 0}</span>
                </Link>
              </li>
            ))}
          </ul>
          {d.statuses && (
            <div className="mt-5 flex flex-wrap gap-2">
              {Object.entries(d.statuses).map(([k, v]) => (
                <span key={k} className="flex items-center gap-1.5 text-xs">
                  <StatusBadge status={k} /> <b>{v}</b>
                </span>
              ))}
            </div>
          )}
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Card title="Recent orders" padded={false} actions={<Button size="sm" variant="outline" href="/admin/orders">All orders</Button>}>
          {d.recent?.length ? (
            <Table head={["Order", "Customer", "Status", "Payment", { label: "Total", className: "text-right" }]}>
              {d.recent.map((o) => (
                <tr key={o._id} className="hover:bg-slate-50/60">
                  <td className="px-6 py-3.5">
                    <Link href={`/admin/orders/${o._id}`} className="font-semibold text-navy hover:text-pink">
                      #{o.orderNumber}
                    </Link>
                    <p className="text-xs text-slate-400">{formatDate(o.createdAt)}</p>
                  </td>
                  <td className="px-6 py-3.5">{o.customer?.name}</td>
                  <td className="px-6 py-3.5">
                    <StatusBadge status={o.status} />
                  </td>
                  <td className="px-6 py-3.5">
                    <StatusBadge status={o.paymentStatus} /> <span className="text-xs text-slate-400 uppercase">{o.paymentMethod}</span>
                  </td>
                  <td className="px-6 py-3.5 text-right font-semibold">{formatPrice(o.total)}</td>
                </tr>
              ))}
            </Table>
          ) : (
            <Empty title="No orders yet" text="Orders will appear here as soon as customers start buying." />
          )}
        </Card>
        <Card title="Best sellers">
          <ul className="space-y-4">
            {(d.top || []).map((p) => (
              <li key={p._id} className="flex items-center gap-3">
                <img src={p.images?.[0]?.url || "/c1-1.jpg"} alt="" className="h-12 w-12 rounded-xl object-cover" />
                <span className="min-w-0 flex-1">
                  <Link href={`/admin/products/${p._id}`} className="block truncate text-sm font-semibold hover:text-pink">
                    {p.name}
                  </Link>
                  <span className="text-xs text-slate-500">{p.salesCount || 0} sold</span>
                </span>
              </li>
            ))}
            {!d.top?.length && <p className="text-sm text-slate-400">No products yet.</p>}
          </ul>
        </Card>
      </div>
    </>
  );
}
