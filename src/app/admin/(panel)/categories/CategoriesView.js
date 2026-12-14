"use client";

import { useState } from "react";
import { ExternalLink, Eye, EyeOff, Home, Menu, Pencil, Plus, Save } from "lucide-react";
import { api, useApi } from "@/components/admin/api";
import { Badge, Button, Card, ConfirmDelete, Empty, Field, Input, Modal, PageHeader, SearchBox, Select, Spinner, Table, Tabs, Toggle } from "@/components/admin/ui";
import { ImageField } from "@/components/admin/Media";
import RichEditor from "@/components/admin/RichEditor";
import SeoPanel from "@/components/admin/SeoPanel";
import { useToast } from "@/components/admin/Toast";
import { slugify, stripHtml, truncate } from "@/lib/utils";

/* eslint-disable @next/next/no-img-element */

const EMPTY = { name: "", slug: "", description: "", image: "", imageAlt: "", banner: "", bannerAlt: "", parent: "", sortOrder: 0, isActive: true, showInMenu: true, showOnHome: true, seo: {} };

function CategoryEditor({ initial, categories, onClose, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState(() => ({ ...EMPTY, ...initial, parent: initial?.parent?._id || initial?.parent || "", seo: initial?.seo || {} }));
  const [tab, setTab] = useState("general");
  const [saving, setSaving] = useState(false);
  const [slugTouched, setSlugTouched] = useState(!!initial?._id);
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v?.target ? v.target.value : v }));
  // Image + alt text pair; picking from the Media Library fills an empty alt with its default alt.
  const img = (k) => ({
    value: form[k],
    onChange: (url, libAlt) => setForm((f) => ({ ...f, [k]: url, ...(libAlt && !f[`${k}Alt`] ? { [`${k}Alt`]: libAlt } : {}) })),
    alt: form[`${k}Alt`] || "",
    onAltChange: set(`${k}Alt`),
  });

  async function save() {
    if (!form.name.trim()) return toast("Name is required", "error");
    setSaving(true);
    try {
      if (form._id) await api(`/api/admin/categories/${form._id}`, { method: "PUT", body: form });
      else await api("/api/admin/categories", { method: "POST", body: form });
      toast(form._id ? "Category saved" : "Category created");
      onSaved();
    } catch (e) {
      toast(e.message, "error");
    }
    setSaving(false);
  }

  return (
    <Modal
      open
      onClose={onClose}
      size="max-w-3xl"
      title={form._id ? `Edit “${initial.name}”` : "New Category"}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button loading={saving} onClick={save}>
            <Save className="h-4 w-4" /> Save Category
          </Button>
        </>
      }
    >
      <Tabs
        tabs={[
          { key: "general", label: "General" },
          { key: "media", label: "Images" },
          { key: "seo", label: "SEO" },
        ]}
        active={tab}
        onChange={setTab}
      />
      {tab === "general" && (
        <div className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Name" required>
              <Input
                value={form.name}
                onChange={(e) => {
                  const name = e.target.value;
                  setForm((f) => ({ ...f, name, slug: slugTouched ? f.slug : slugify(name) }));
                }}
              />
            </Field>
            <Field label="Slug" hint={`/product-category/${form.slug || "slug"}`}>
              <Input
                value={form.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  set("slug")(slugify(e.target.value));
                }}
              />
            </Field>
            <Field label="Parent category">
              <Select value={form.parent} onChange={set("parent")}>
                <option value="">— None (top level) —</option>
                {categories
                  .filter((c) => c._id !== form._id)
                  .map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
              </Select>
            </Field>
            <Field label="Sort order" hint="Lower numbers appear first">
              <Input type="number" value={form.sortOrder} onChange={set("sortOrder")} />
            </Field>
          </div>
          <div>
            <span className="mb-1.5 block text-[13px] font-semibold text-slate-700">Description</span>
            <p className="mb-2 text-xs text-slate-400">Shown on the category page. Good descriptions help category pages rank.</p>
            <RichEditor value={form.description} onChange={set("description")} minHeight={160} />
          </div>
          <div className="grid gap-4 rounded-2xl border border-slate-100 bg-slate-50/50 p-4 sm:grid-cols-3">
            <Toggle checked={form.isActive} onChange={set("isActive")} label="Active" description="Visible on the store" />
            <Toggle checked={form.showInMenu} onChange={set("showInMenu")} label="In menu" description="Shop mega-menu" />
            <Toggle checked={form.showOnHome} onChange={set("showOnHome")} label="On homepage" description="“Chosen for you” tabs" />
          </div>
        </div>
      )}
      {tab === "media" && (
        <div className="grid gap-6 sm:grid-cols-2">
          <ImageField label="Thumbnail" {...img("image")} aspect="aspect-square" hint="Used in menus & category grids" />
          <ImageField label="Banner" {...img("banner")} hint="Top banner on the category page (optional)" />
        </div>
      )}
      {tab === "seo" && (
        <SeoPanel
          value={form.seo}
          onChange={set("seo")}
          fallbackTitle={form.name}
          fallbackDescription={truncate(stripHtml(form.description || ""), 160)}
          path={`/product-category/${form.slug}`}
        />
      )}
    </Modal>
  );
}

export default function CategoriesView() {
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState(null);
  const toast = useToast();
  const { data, loading, reload, setData } = useApi(`/api/admin/categories?limit=300&q=${encodeURIComponent(q)}`);
  const items = data?.items || [];

  async function quick(c, key) {
    const value = !c[key];
    setData({ ...data, items: items.map((x) => (x._id === c._id ? { ...x, [key]: value } : x)) });
    try {
      await api(`/api/admin/categories/${c._id}`, { method: "PUT", body: { [key]: value } });
    } catch (e) {
      toast(e.message, "error");
      reload();
    }
  }

  return (
    <>
      <PageHeader
        title="Categories"
        subtitle="Organise products. Each category has its own page, banner and SEO."
        actions={
          <Button onClick={() => setEditing({})}>
            <Plus className="h-4 w-4" /> Add Category
          </Button>
        }
      />
      <Card padded={false}>
        <div className="border-b border-slate-100 p-4">
          <SearchBox value={q} onChange={setQ} placeholder="Search categories…" />
        </div>
        {loading && !data ? (
          <Spinner />
        ) : !items.length ? (
          <Empty title="No categories yet" action={<Button onClick={() => setEditing({})}>Create a category</Button>} />
        ) : (
          <Table head={["Category", "Parent", "Visibility", "SEO", "Order", { label: "", className: "text-right" }]}>
            {items.map((c) => (
              <tr key={c._id} className="hover:bg-slate-50/60">
                <td className="px-6 py-3">
                  <div className="flex items-center gap-3">
                    <img src={c.image || "/c1-1.jpg"} alt={c.imageAlt || ""} className="h-12 w-12 rounded-xl border border-slate-100 object-cover" />
                    <div>
                      <button onClick={() => setEditing(c)} className="font-semibold text-slate-800 hover:text-pink">
                        {c.name}
                      </button>
                      <p className="text-xs text-slate-400">/product-category/{c.slug}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-3 text-slate-600">{c.parent?.name || "—"}</td>
                <td className="px-6 py-3">
                  <div className="flex gap-1">
                    {[
                      ["isActive", c.isActive ? Eye : EyeOff, "Active"],
                      ["showInMenu", Menu, "Show in menu"],
                      ["showOnHome", Home, "Show on homepage"],
                    ].map(([k, Icon, label]) => (
                      <button
                        key={k}
                        title={label}
                        onClick={() => quick(c, k)}
                        className={`grid h-8 w-8 place-items-center rounded-lg transition ${c[k] ? "bg-navy text-white" : "bg-slate-100 text-slate-400 hover:text-navy"}`}
                      >
                        <Icon className="h-4 w-4" />
                      </button>
                    ))}
                  </div>
                </td>
                <td className="px-6 py-3">
                  {c.seo?.metaTitle && c.seo?.metaDescription ? <Badge color="green">Optimised</Badge> : <Badge color="yellow">Default</Badge>}
                </td>
                <td className="px-6 py-3 text-slate-500">{c.sortOrder}</td>
                <td className="px-6 py-3">
                  <div className="flex justify-end gap-1">
                    <a href={`/product-category/${c.slug}`} target="_blank" rel="noopener" className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-navy" title="View">
                      <ExternalLink className="h-4 w-4" />
                    </a>
                    <button onClick={() => setEditing(c)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-navy" title="Edit">
                      <Pencil className="h-4 w-4" />
                    </button>
                    <ConfirmDelete
                      message={`Delete "${c.name}"? Products in it will be kept but unassigned.`}
                      onConfirm={async () => {
                        await api(`/api/admin/categories/${c._id}`, { method: "DELETE" });
                        toast("Category deleted");
                        reload();
                      }}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
      {editing && (
        <CategoryEditor
          initial={editing}
          categories={items}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            reload();
          }}
        />
      )}
    </>
  );
}
