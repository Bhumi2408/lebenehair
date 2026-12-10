"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ExternalLink, Flame, GripVertical, Plus, Save, Sparkles, Star, Trash2 } from "lucide-react";
import { api, useApi } from "@/components/admin/api";
import { Button, Card, ConfirmDelete, Field, Input, PageHeader, Select, Spinner, Textarea, Toggle } from "@/components/admin/ui";
import { ImageField, ImagesField } from "@/components/admin/Media";
import RichEditor from "@/components/admin/RichEditor";
import SeoPanel from "@/components/admin/SeoPanel";
import { useToast } from "@/components/admin/Toast";
import { discountPercent, slugify, stripHtml, truncate } from "@/lib/utils";

const EMPTY = {
  name: "",
  slug: "",
  sku: "",
  shortDescription: "",
  description: "",
  price: "",
  salePrice: "",
  images: [],
  category: "",
  categories: [],
  tags: "",
  stock: 100,
  trackStock: false,
  optionName: "",
  variants: [],
  specs: [],
  faqs: [],
  isTrending: false,
  isFeatured: false,
  isNewArrival: false,
  status: "published",
  sortOrder: 0,
  seo: {},
};

function fromItem(item) {
  return {
    ...EMPTY,
    ...item,
    category: item.category?._id || item.category || "",
    categories: (item.categories || []).map(String),
    tags: (item.tags || []).join(", "),
    price: item.price ?? "",
    salePrice: item.salePrice ?? "",
    seo: item.seo || {},
  };
}

function RowList({ items, onChange, fields, addLabel, empty }) {
  const update = (i, k, v) => onChange(items.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  return (
    <div className="space-y-3">
      {!items.length && <p className="rounded-xl bg-slate-50 p-4 text-center text-sm text-slate-400">{empty}</p>}
      {items.map((row, i) => (
        <div key={i} className="flex items-start gap-2 rounded-xl border border-slate-100 bg-slate-50/50 p-3">
          <GripVertical className="mt-3 h-4 w-4 shrink-0 text-slate-300" />
          <div className="grid flex-1 gap-2" style={{ gridTemplateColumns: fields.map((f) => f.width || "1fr").join(" ") }}>
            {fields.map((f) =>
              f.textarea ? (
                <Textarea key={f.key} rows={2} placeholder={f.placeholder} value={row[f.key] ?? ""} onChange={(e) => update(i, f.key, e.target.value)} />
              ) : (
                <Input
                  key={f.key}
                  type={f.type || "text"}
                  placeholder={f.placeholder}
                  value={row[f.key] ?? ""}
                  onChange={(e) => update(i, f.key, e.target.value)}
                />
              )
            )}
          </div>
          <button type="button" onClick={() => onChange(items.filter((_, j) => j !== i))} className="mt-1.5 rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-500">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" onClick={() => onChange([...items, {}])}>
        <Plus className="h-3.5 w-3.5" /> {addLabel}
      </Button>
    </div>
  );
}

export default function ProductForm({ id }) {
  const isNew = !id;
  const router = useRouter();
  const toast = useToast();
  const [form, setForm] = useState(isNew ? EMPTY : null);
  const [saving, setSaving] = useState(false);
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const cats = useApi("/api/admin/categories?limit=300");

  useEffect(() => {
    if (isNew) return;
    api(`/api/admin/products/${id}`)
      .then(({ item }) => setForm(fromItem(item)))
      .catch((e) => {
        toast(e.message, "error");
        router.push("/admin/products");
      });
  }, [id, isNew, router, toast]);

  if (!form) return <Spinner />;

  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v?.target ? (v.target.type === "checkbox" ? v.target.checked : v.target.value) : v }));
  const categories = cats.data?.items || [];

  function onName(e) {
    const name = e.target.value;
    setForm((f) => ({ ...f, name, slug: slugTouched ? f.slug : slugify(name) }));
  }

  async function save(e) {
    e?.preventDefault();
    if (!form.name.trim()) return toast("Product name is required", "error");
    if (form.price === "" && !form.variants.length) return toast("Please enter a price", "error");
    setSaving(true);
    try {
      const body = { ...form };
      delete body.ratingAvg;
      delete body.ratingCount;
      delete body.salesCount;
      if (isNew) {
        const r = await api("/api/admin/products", { method: "POST", body });
        toast("Product created");
        router.replace(`/admin/products/${r.item._id}`);
      } else {
        const r = await api(`/api/admin/products/${id}`, { method: "PUT", body });
        setForm(fromItem(r.item));
        toast("Product saved");
      }
    } catch (err) {
      toast(err.message, "error");
    }
    setSaving(false);
  }

  const off = discountPercent({ price: Number(form.price), salePrice: Number(form.salePrice) });

  return (
    <form onSubmit={save}>
      <PageHeader
        back="/admin/products"
        title={isNew ? "Add Product" : form.name || "Edit Product"}
        subtitle={isNew ? "Create a new product for your store." : `/product/${form.slug}`}
        actions={
          <>
            {!isNew && (
              <Button variant="outline" type="button" onClick={() => window.open(`/product/${form.slug}`, "_blank")}>
                <ExternalLink className="h-4 w-4" /> View
              </Button>
            )}
            <Button type="submit" loading={saving}>
              <Save className="h-4 w-4" /> {isNew ? "Create Product" : "Save Changes"}
            </Button>
          </>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <div className="min-w-0 space-y-6">
          <Card title="General">
            <div className="space-y-5">
              <Field label="Product name" required>
                <Input value={form.name} onChange={onName} placeholder="e.g. Silk Base Hair Topper" />
              </Field>
              <Field label="URL slug" hint={`Product URL: /product/${form.slug || "your-slug"}`}>
                <Input
                  value={form.slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    set("slug")(slugify(e.target.value));
                  }}
                />
              </Field>
              <Field label="Short description" hint="Shown next to the price on the product page and used as the default meta description.">
                <Textarea rows={3} value={form.shortDescription || ""} onChange={set("shortDescription")} />
              </Field>
              <div>
                <span className="mb-1.5 block text-[13px] font-semibold text-slate-700">Full description</span>
                <RichEditor value={form.description || ""} onChange={set("description")} />
              </div>
            </div>
          </Card>

          <Card title="Images" subtitle="First image is the main image. Add descriptive alt text for image SEO.">
            <ImagesField value={form.images} onChange={set("images")} />
          </Card>

          <Card title="Pricing">
            <div className="grid gap-5 sm:grid-cols-3">
              <Field label="Regular price (₹)" required={!form.variants.length}>
                <Input type="number" min="0" value={form.price} onChange={set("price")} />
              </Field>
              <Field label="Sale price (₹)" hint="Leave empty if not on sale">
                <Input type="number" min="0" value={form.salePrice} onChange={set("salePrice")} />
              </Field>
              <div className="flex items-end">
                {off > 0 && <span className="mb-2 rounded-full bg-pink-soft px-3 py-1.5 text-sm font-bold text-pink">{off}% OFF</span>}
              </div>
            </div>
          </Card>

          <Card title="Variants" subtitle="Optional — e.g. colours, sizes or lengths, each with its own price and stock.">
            <Field label="Option name" className="mb-4 max-w-xs" hint="Shown to customers, e.g. Color, Size, Length">
              <Input value={form.optionName || ""} onChange={set("optionName")} placeholder="Color" />
            </Field>
            <div className="space-y-3">
              {form.variants.map((v, i) => {
                const upd = (k, val) => set("variants")(form.variants.map((x, j) => (j === i ? { ...x, [k]: val } : x)));
                return (
                  <div key={i} className="grid gap-3 rounded-xl border border-slate-100 bg-slate-50/50 p-3 sm:grid-cols-[90px_1fr]">
                    <ImageField value={v.image} onChange={(url) => upd("image", url)} label="" aspect="aspect-square" />
                    <div className="grid grid-cols-2 gap-2 md:grid-cols-5">
                      <Input className="md:col-span-2" placeholder="Label (e.g. Natural Black)" value={v.label || ""} onChange={(e) => upd("label", e.target.value)} />
                      <Input placeholder="SKU" value={v.sku || ""} onChange={(e) => upd("sku", e.target.value)} />
                      <Input type="number" placeholder="Price" value={v.price ?? ""} onChange={(e) => upd("price", e.target.value)} />
                      <Input type="number" placeholder="Sale" value={v.salePrice ?? ""} onChange={(e) => upd("salePrice", e.target.value)} />
                      <Input type="number" placeholder="Stock" value={v.stock ?? ""} onChange={(e) => upd("stock", e.target.value)} />
                      <div className="col-span-2 flex items-center justify-end md:col-span-4">
                        <button
                          type="button"
                          onClick={() => set("variants")(form.variants.filter((_, j) => j !== i))}
                          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-red-500 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Remove
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
              <p className="text-xs text-slate-400">Leave a variant&apos;s price empty to use the product&apos;s regular/sale price.</p>
              <Button type="button" variant="outline" size="sm" onClick={() => set("variants")([...form.variants, { label: "", stock: 100 }])}>
                <Plus className="h-3.5 w-3.5" /> Add variant
              </Button>
            </div>
          </Card>

          <Card title="Specifications" subtitle="Shown in the Additional Information tab.">
            <RowList
              items={form.specs}
              onChange={set("specs")}
              addLabel="Add specification"
              empty="No specifications yet — e.g. Material: 100% Human Hair"
              fields={[
                { key: "name", placeholder: "Name (e.g. Material)", width: "1fr" },
                { key: "value", placeholder: "Value (e.g. Remy human hair)", width: "2fr" },
              ]}
            />
          </Card>

          <Card title="Product FAQs" subtitle="Displayed on the product page and added as FAQPage schema for rich results.">
            <RowList
              items={form.faqs}
              onChange={set("faqs")}
              addLabel="Add FAQ"
              empty="No FAQs yet."
              fields={[
                { key: "q", placeholder: "Question" },
                { key: "a", placeholder: "Answer", textarea: true },
              ]}
            />
          </Card>

          <Card title="Search Engine Optimisation" subtitle="Control how this product appears on Google and social media.">
            <SeoPanel
              value={form.seo}
              onChange={set("seo")}
              fallbackTitle={form.name}
              fallbackDescription={truncate(form.shortDescription || stripHtml(form.description || ""), 160)}
              path={`/product/${form.slug || ""}`}
            />
          </Card>
        </div>

        <div className="space-y-6 xl:sticky xl:top-24 xl:self-start">
          <Card title="Publish">
            <div className="space-y-4">
              <Field label="Status">
                <Select value={form.status} onChange={set("status")}>
                  <option value="published">Published</option>
                  <option value="draft">Draft (hidden)</option>
                </Select>
              </Field>
              <Field label="Sort order" hint="Lower numbers appear first">
                <Input type="number" value={form.sortOrder ?? 0} onChange={set("sortOrder")} />
              </Field>
              <Button type="submit" loading={saving} className="w-full">
                <Save className="h-4 w-4" /> {isNew ? "Create Product" : "Save Changes"}
              </Button>
              {!isNew && (
                <div className="flex justify-center">
                  <ConfirmDelete
                    small={false}
                    label="Delete product"
                    message={`Delete "${form.name}" permanently?`}
                    onConfirm={async () => {
                      await api(`/api/admin/products/${id}`, { method: "DELETE" });
                      toast("Product deleted");
                      router.push("/admin/products");
                    }}
                  />
                </div>
              )}
            </div>
          </Card>

          <Card title="Homepage placement">
            <div className="space-y-4">
              {[
                ["isTrending", Flame, "Trending", "Shown in “Trending Products” on the homepage"],
                ["isFeatured", Star, "Featured / Signature", "Shown in “Our Signature Collection”"],
                ["isNewArrival", Sparkles, "New arrival", "Shown in the “New Arrivals” tab"],
              ].map(([k, Icon, label, desc]) => (
                <div key={k} className="flex items-start gap-3">
                  <span className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg ${form[k] ? "bg-pink text-white" : "bg-slate-100 text-slate-400"}`}>
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="flex-1">
                    <Toggle checked={form[k]} onChange={set(k)} label={label} description={desc} />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card title="Organisation">
            <div className="space-y-4">
              <Field label="Primary category" hint="Used for breadcrumbs and URLs">
                <Select value={form.category} onChange={set("category")}>
                  <option value="">— None —</option>
                  {categories.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              </Field>
              <div>
                <span className="mb-1.5 block text-[13px] font-semibold text-slate-700">Also show in</span>
                <div className="max-h-48 space-y-1 overflow-y-auto rounded-xl border border-slate-200 p-2">
                  {categories.map((c) => {
                    const on = form.categories.includes(c._id) || form.category === c._id;
                    return (
                      <label key={c._id} className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-slate-50">
                        <input
                          type="checkbox"
                          className="accent-pink"
                          checked={on}
                          disabled={form.category === c._id}
                          onChange={(e) =>
                            set("categories")(e.target.checked ? [...form.categories, c._id] : form.categories.filter((x) => x !== c._id))
                          }
                        />
                        {c.name}
                      </label>
                    );
                  })}
                  {!categories.length && <p className="p-2 text-xs text-slate-400">No categories yet.</p>}
                </div>
              </div>
              <Field label="Tags" hint="Comma separated — used in search">
                <Input value={form.tags} onChange={set("tags")} placeholder="topper, silk base, human hair" />
              </Field>
            </div>
          </Card>

          <Card title="Inventory">
            <div className="space-y-4">
              <Field label="SKU">
                <Input value={form.sku || ""} onChange={set("sku")} />
              </Field>
              <Toggle checked={form.trackStock} onChange={set("trackStock")} label="Track stock" description="Prevents overselling; out-of-stock items can't be ordered." />
              {form.trackStock && !form.variants.length && (
                <Field label="Stock quantity">
                  <Input type="number" value={form.stock ?? 0} onChange={set("stock")} />
                </Field>
              )}
              {form.trackStock && form.variants.length > 0 && <p className="text-xs text-slate-400">Stock is managed per variant above.</p>}
            </div>
          </Card>
        </div>
      </div>
    </form>
  );
}
