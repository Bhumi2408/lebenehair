"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Download, Eye } from "lucide-react";
import { api, useApi } from "@/components/admin/api";
import { Button, Card, Empty, Input, PageHeader, Pager, SearchBox, Select, Spinner, StatusBadge, Table } from "@/components/admin/ui";
import { useToast } from "@/components/admin/Toast";
import { ORDER_STATUSES, formatDate, formatPrice } from "@/lib/utils";
import { downloadOrdersCsv } from "./csv";

export default function OrdersList() {
  const sp = useSearchParams();
  const toast = useToast();
  const [status, setStatus] = useState(sp.get("status") || "");
  const [payment, setPayment] = useState("");
  const [method, setMethod] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [exporting, setExporting] = useState(false);
  const [returns, setReturns] = useState(sp.get("returns") || "");
  const filters = { q, status, payment, method, from, to, returns };
  const qs = new URLSearchParams({ ...filters, page, limit: 20 }).toString();
  const { data, loading } = useApi(`/api/admin/orders?${qs}`);
  const pendingReturns = useApi("/api/admin/orders?returns=pending&limit=1").data?.total || 0;

  const change = (setter) => (e) => {
    setter(e?.target ? e.target.value : e);
    setPage(1);
  };

  async function exportCsv() {
    setExporting(true);
    try {
      const all = [];
      for (let p = 1; p < 50; p++) {
        const r = await api(`/api/admin/orders?${new URLSearchParams({ ...filters, page: p, limit: 500 })}`);
        all.push(...r.items);
        if (p >= r.pages) break;
      }
      downloadOrdersCsv(all);
      toast(`${all.length} orders exported`);
    } catch (e) {
      toast(e.message, "error");
    }
    setExporting(false);
  }

  return (
    <>
      <PageHeader
        title="Orders"
        subtitle="Track, fulfil and manage every order. Razorpay payments are verified automatically."
        actions={
          <Button variant="outline" loading={exporting} onClick={exportCsv}>
            <Download className="h-4 w-4" /> Export CSV
          </Button>
        }
      />

      <div className="no-scrollbar mb-5 flex gap-2 overflow-x-auto">
        {["", ...ORDER_STATUSES].map((s) => (
          <button
            key={s || "all"}
            onClick={() => {
              setReturns("");
              change(setStatus)(s);
            }}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold capitalize transition ${
              !returns && status === s ? "bg-navy text-white shadow-lg shadow-navy/20" : "border border-slate-200 bg-white text-slate-600 hover:border-navy"
            }`}
          >
            {s || "All orders"}
          </button>
        ))}
        <button
          onClick={() => {
            setStatus("");
            change(setReturns)("pending");
          }}
          className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
            returns ? "bg-navy text-white shadow-lg shadow-navy/20" : "border border-amber-300 bg-amber-50 text-amber-800 hover:border-navy"
          }`}
        >
          Return / refund requests
          {pendingReturns > 0 && <span className="rounded-full bg-pink px-2 py-0.5 text-xs text-white">{pendingReturns}</span>}
        </button>
      </div>

      <Card padded={false}>
        <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 p-4">
          <SearchBox value={q} onChange={change(setQ)} placeholder="Order #, name, email, phone…" />
          <Select className="!w-56" value={payment} onChange={change(setPayment)}>
            <option value="">Any payment</option>
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
            <option value="refunded">Refunded</option>
            <option value="unpaid">Unpaid online (not placed)</option>
          </Select>
          <Select className="!w-44" value={method} onChange={change(setMethod)}>
            <option value="">Any method</option>
            <option value="razorpay">Razorpay</option>
            <option value="cod">Cash on Delivery</option>
          </Select>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Input type="date" className="!w-40" value={from} onChange={change(setFrom)} aria-label="From date" /> to
            <Input type="date" className="!w-40" value={to} onChange={change(setTo)} aria-label="To date" />
          </div>
        </div>
        {payment === "unpaid" && (
          <p className="border-b border-slate-100 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Online checkouts where the customer closed the payment window or the payment failed. These are not orders: no stock was
            reserved and nothing needs to be shipped. They are hidden from all order lists and appear automatically if the payment is
            completed later.
          </p>
        )}
        {loading && !data ? (
          <Spinner />
        ) : !data?.items?.length ? (
          <Empty title="No orders found" text="Orders will appear here once customers check out. Try changing the filters." />
        ) : (
          <Table head={["Order", "Date", "Customer", "Items", "Payment", "Status", { label: "Total", className: "text-right" }, ""]}>
            {data.items.map((o) => (
              <tr key={o._id} className="hover:bg-slate-50/60">
                <td className="px-6 py-3.5">
                  <Link href={`/admin/orders/${o._id}`} className="font-bold text-navy hover:text-pink">
                    #{o.orderNumber}
                  </Link>
                </td>
                <td className="px-6 py-3.5 whitespace-nowrap text-slate-500">
                  {formatDate(o.createdAt)}
                  <span className="block text-xs">{new Date(o.createdAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}</span>
                </td>
                <td className="px-6 py-3.5">
                  <p className="font-medium">{o.customer?.name}</p>
                  <p className="text-xs text-slate-400">{o.customer?.phone}</p>
                </td>
                <td className="px-6 py-3.5 text-slate-600">{(o.items || []).reduce((s, i) => s + (i.qty || 0), 0)} item(s)</td>
                <td className="px-6 py-3.5">
                  <StatusBadge status={o.paymentStatus} />
                  <span className="mt-0.5 block text-[11px] font-semibold text-slate-400 uppercase">{o.paymentMethod === "cod" ? "COD" : "Razorpay"}</span>
                </td>
                <td className="px-6 py-3.5">
                  <StatusBadge status={o.status} />
                  {o.returnRequest?.status === "pending" && (
                    <span className="mt-1 block text-[11px] font-bold text-amber-600 uppercase">
                      {o.returnRequest.kind === "refund" ? "Refund" : "Return"} requested
                    </span>
                  )}
                </td>
                <td className="px-6 py-3.5 text-right font-bold">{formatPrice(o.total)}</td>
                <td className="px-6 py-3.5 text-right">
                  <Link href={`/admin/orders/${o._id}`} className="inline-flex rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-navy" aria-label="View order">
                    <Eye className="h-4 w-4" />
                  </Link>
                </td>
              </tr>
            ))}
          </Table>
        )}
        <Pager page={data?.page} pages={data?.pages} total={data?.total} onChange={setPage} />
      </Card>
    </>
  );
}
