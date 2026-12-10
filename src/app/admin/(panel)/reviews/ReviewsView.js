"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Check, Plus, Save, Star, X } from "lucide-react";
import { api, useApi } from "@/components/admin/api";
import { Button, Card, ConfirmDelete, Empty, Field, Input, Modal, PageHeader, Pager, SearchBox, Select, Spinner, StatusBadge, Textarea } from "@/components/admin/ui";
import { useToast } from "@/components/admin/Toast";
import { formatDate } from "@/lib/utils";

/* eslint-disable @next/next/no-img-element */

function StarsRow({ value }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={`${value} stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} className={`h-3.5 w-3.5 ${i <= value ? "fill-amber-400 text-amber-400" : "text-slate-200"}`} />
      ))}
    </span>
  );
}

export default function ReviewsView() {
  const sp = useSearchParams();
  const [status, setStatus] = useState(sp.get("status") || "");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [adding, setAdding] = useState(null);
  const [saving, setSaving] = useState(false);
  const toast = useToast();
  const { data, loading, reload, setData } = useApi(`/api/admin/reviews?${new URLSearchParams({ status, q, page, limit: 20 })}`);
  const products = useApi(adding ? "/api/admin/products?limit=500" : null);

  async function setReviewStatus(r, next) {
    setData({ ...data, items: data.items.map((x) => (x._id === r._id ? { ...x, status: next } : x)) });
    try {
      await api(`/api/admin/reviews/${r._id}`, { method: "PUT", body: { status: next } });
      toast(next === "approved" ? "Review approved – now visible on the product" : "Review hidden");
    } catch (e) {
      toast(e.message, "error");
      reload();
    }
  }

  async function add() {
    if (!adding.product || !adding.name) return toast("Product and name are required", "error");
    setSaving(true);
    try {
      await api("/api/admin/reviews", { method: "POST", body: { ...adding, status: "approved" } });
      toast("Review added");
      setAdding(null);
      reload();
    } catch (e) {
      toast(e.message, "error");
    }
    setSaving(false);
  }

  return (
    <>
      <PageHeader
        title="Reviews"
        subtitle="Customer reviews appear on products only after you approve them. Ratings update automatically."
        actions={
          <Button onClick={() => setAdding({ product: "", name: "", rating: 5, comment: "" })}>
            <Plus className="h-4 w-4" /> Add review
          </Button>
        }
      />
      <div className="no-scrollbar mb-5 flex gap-2 overflow-x-auto">
        {[
          ["", "All"],
          ["pending", "Pending"],
          ["approved", "Approved"],
          ["rejected", "Rejected"],
        ].map(([k, l]) => (
          <button
            key={k || "all"}
            onClick={() => {
              setStatus(k);
              setPage(1);
            }}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${status === k ? "bg-navy text-white" : "border border-slate-200 bg-white text-slate-600 hover:border-navy"}`}
          >
            {l}
          </button>
        ))}
      </div>
      <Card padded={false}>
        <div className="border-b border-slate-100 p-4">
          <SearchBox value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder="Search reviews…" />
        </div>
        {loading && !data ? (
          <Spinner />
        ) : !data?.items?.length ? (
          <Empty title="No reviews here" />
        ) : (
          <ul className="divide-y divide-slate-100">
            {data.items.map((r) => (
              <li key={r._id} className="flex flex-wrap items-start gap-4 px-6 py-5">
                <img src={r.product?.images?.[0]?.url || "/c1-1.jpg"} alt="" className="h-14 w-14 rounded-xl object-cover" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <b className="text-slate-800">{r.name}</b>
                    <StarsRow value={r.rating} />
                    <StatusBadge status={r.status} />
                    <span className="text-xs text-slate-400">{formatDate(r.createdAt)}</span>
                  </div>
                  <a href={`/product/${r.product?.slug}`} target="_blank" rel="noopener" className="text-xs font-semibold text-pink">
                    {r.product?.name || "Deleted product"}
                  </a>
                  {r.comment && <p className="mt-2 text-sm leading-relaxed text-slate-600">{r.comment}</p>}
                  {r.email && <p className="mt-1 text-xs text-slate-400">{r.email}</p>}
                </div>
                <div className="flex gap-1">
                  {r.status !== "approved" && (
                    <Button size="sm" onClick={() => setReviewStatus(r, "approved")}>
                      <Check className="h-3.5 w-3.5" /> Approve
                    </Button>
                  )}
                  {r.status !== "rejected" && (
                    <Button size="sm" variant="outline" onClick={() => setReviewStatus(r, "rejected")}>
                      <X className="h-3.5 w-3.5" /> Reject
                    </Button>
                  )}
                  <ConfirmDelete
                    onConfirm={async () => {
                      await api(`/api/admin/reviews/${r._id}`, { method: "DELETE" });
                      toast("Review deleted");
                      reload();
                    }}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
        <Pager page={data?.page} pages={data?.pages} total={data?.total} onChange={setPage} />
      </Card>

      <Modal
        open={!!adding}
        onClose={() => setAdding(null)}
        title="Add a review"
        size="max-w-lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setAdding(null)}>
              Cancel
            </Button>
            <Button loading={saving} onClick={add}>
              <Save className="h-4 w-4" /> Add review
            </Button>
          </>
        }
      >
        {adding && (
          <div className="space-y-4">
            <p className="text-xs text-slate-500">Use this for genuine reviews received offline (WhatsApp, in store).</p>
            <Field label="Product" required>
              <Select value={adding.product} onChange={(e) => setAdding({ ...adding, product: e.target.value })}>
                <option value="">Choose product…</option>
                {(products.data?.items || []).map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Customer name" required>
              <Input value={adding.name} onChange={(e) => setAdding({ ...adding, name: e.target.value })} />
            </Field>
            <Field label="Rating">
              <Select value={adding.rating} onChange={(e) => setAdding({ ...adding, rating: Number(e.target.value) })}>
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {n} star{n > 1 ? "s" : ""}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Review">
              <Textarea rows={4} value={adding.comment} onChange={(e) => setAdding({ ...adding, comment: e.target.value })} />
            </Field>
          </div>
        )}
      </Modal>
    </>
  );
}
