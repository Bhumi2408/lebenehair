"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Copy, ExternalLink, Flame, Pencil, Plus, Sparkles, Star } from "lucide-react";
import { api, useApi } from "@/components/admin/api";
import { Button, Card, ConfirmDelete, Empty, PageHeader, Pager, SearchBox, Select, Spinner, StatusBadge, Table } from "@/components/admin/ui";
import { useToast } from "@/components/admin/Toast";
import { formatPrice, priceRange } from "@/lib/utils";

/* eslint-disable @next/next/no-img-element */

export default function ProductsList() {
  const sp = useSearchParams();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [category, setCategory] = useState("");
  const [flag, setFlag] = useState(sp.get("flag") || "");
  const [status, setStatus] = useState("");
  const [stock, setStock] = useState(sp.get("stock") || "");
  const toast = useToast();
  const qs = new URLSearchParams({ page, limit: 20, q, category, flag, status, stock }).toString();
  const { data, loading, reload, setData } = useApi(`/api/admin/products?${qs}`);
  const cats = useApi("/api/admin/categories?limit=200");

  async function toggle(p, key) {
    const value = !p[key];
    setData({ ...data, items: data.items.map((x) => (x._id === p._id ? { ...x, [key]: value } : x)) });
    try {
      await api(`/api/admin/products/${p._id}`, { method: "PUT", body: { [key]: value } });
      toast(`${p.name}: ${key.replace("is", "")} ${value ? "ON" : "OFF"}`);
    } catch (e) {
      toast(e.message, "error");
      reload();
    }
  }

  async function duplicate(p) {
    try {
      const { item } = await api(`/api/admin/products/${p._id}`);
      const { _id, createdAt, updatedAt, slug, salesCount, ratingAvg, ratingCount, ...rest } = item;
      rest.category = rest.category?._id || rest.category;
      rest.variants = (rest.variants || []).map(({ _id: _v, ...v }) => v);
      const r = await api("/api/admin/products", { method: "POST", body: { ...rest, name: `${item.name} (Copy)`, status: "draft" } });
      toast("Product duplicated as draft");
      router.push(`/admin/products/${r.item._id}`);
    } catch (e) {
      toast(e.message, "error");
    }
  }

  return (
    <>
      <PageHeader
        title="Products"
        subtitle="Manage your catalogue, homepage flags (Trending / Featured) and SEO."
        actions={
          <Button href="/admin/products/new">
            <Plus className="h-4 w-4" /> Add Product
          </Button>
        }
      />
      <Card padded={false}>
        <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 p-4">
          <SearchBox value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder="Search name, SKU, tag…" />
          <Select className="!w-48" value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }}>
            <option value="">All categories</option>
            {(cats.data?.items || []).map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </Select>
          <Select className="!w-40" value={flag} onChange={(e) => { setFlag(e.target.value); setPage(1); }}>
            <option value="">All products</option>
            <option value="trending">Trending</option>
            <option value="featured">Featured</option>
            <option value="new">New arrivals</option>
          </Select>
          <Select className="!w-36" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
            <option value="">Any status</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </Select>
          <Select className="!w-36" value={stock} onChange={(e) => { setStock(e.target.value); setPage(1); }}>
            <option value="">Any stock</option>
            <option value="out">Out of stock</option>
          </Select>
        </div>
        {loading && !data ? (
          <Spinner />
        ) : !data?.items?.length ? (
          <Empty title="No products found" action={<Button href="/admin/products/new">Add your first product</Button>} />
        ) : (
          <Table
            head={[
              "Product",
              "Category",
              "Price",
              "Stock",
              { label: "Homepage", className: "text-center" },
              "Status",
              { label: "", className: "text-right" },
            ]}
          >
            {data.items.map((p) => {
              const r = priceRange(p);
              return (
                <tr key={p._id} className="hover:bg-slate-50/60">
                  <td className="px-6 py-3">
                    <div className="flex items-center gap-3">
                      <img src={p.images?.[0]?.url || "/c1-1.jpg"} alt="" className="h-12 w-12 rounded-xl border border-slate-100 object-cover" />
                      <div className="min-w-0">
                        <Link href={`/admin/products/${p._id}`} className="block max-w-[260px] truncate font-semibold text-slate-800 hover:text-pink">
                          {p.name}
                        </Link>
                        <p className="text-xs text-slate-400">
                          {p.sku || "—"} {p.variants?.length ? `· ${p.variants.length} variants` : ""}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-3 text-slate-600">{p.category?.name || "—"}</td>
                  <td className="px-6 py-3">
                    <span className="font-semibold">{r.min === r.max ? formatPrice(r.min) : `${formatPrice(r.min)}–${formatPrice(r.max)}`}</span>
                    {!p.variants?.length && p.salePrice > 0 && p.salePrice < p.price && (
                      <span className="block text-xs text-slate-400 line-through">{formatPrice(p.price)}</span>
                    )}
                  </td>
                  <td className="px-6 py-3">
                    {p.trackStock ? (
                      <span className={p.stock <= 0 ? "font-semibold text-red-500" : p.stock <= 5 ? "font-semibold text-amber-500" : ""}>{p.stock}</span>
                    ) : (
                      <span className="text-xs text-slate-400">Not tracked</span>
                    )}
                  </td>
                  <td className="px-6 py-3">
                    <div className="flex justify-center gap-1">
                      {[
                        ["isTrending", Flame, "Trending"],
                        ["isFeatured", Star, "Featured (Signature)"],
                        ["isNewArrival", Sparkles, "New arrival"],
                      ].map(([k, Icon, label]) => (
                        <button
                          key={k}
                          title={label}
                          onClick={() => toggle(p, k)}
                          className={`grid h-8 w-8 place-items-center rounded-lg transition ${
                            p[k] ? "bg-pink text-white shadow shadow-pink/30" : "bg-slate-100 text-slate-400 hover:text-pink"
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </button>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-3">
                    <StatusBadge status={p.status} />
                  </td>
                  <td className="px-6 py-3">
                    <div className="flex justify-end gap-1">
                      <a href={`/product/${p.slug}`} target="_blank" rel="noopener" className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-navy" title="View">
                        <ExternalLink className="h-4 w-4" />
                      </a>
                      <button onClick={() => duplicate(p)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-navy" title="Duplicate">
                        <Copy className="h-4 w-4" />
                      </button>
                      <Link href={`/admin/products/${p._id}`} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-navy" title="Edit">
                        <Pencil className="h-4 w-4" />
                      </Link>
                      <ConfirmDelete
                        message={`Delete "${p.name}"? Its reviews will also be deleted.`}
                        onConfirm={async () => {
                          await api(`/api/admin/products/${p._id}`, { method: "DELETE" });
                          toast("Product deleted");
                          reload();
                        }}
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </Table>
        )}
        <Pager page={data?.page} pages={data?.pages} total={data?.total} onChange={setPage} />
      </Card>
    </>
  );
}
