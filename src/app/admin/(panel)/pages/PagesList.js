"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ExternalLink, Lock, Pencil, Plus } from "lucide-react";
import { api, useApi } from "@/components/admin/api";
import { Badge, Button, Card, ConfirmDelete, Field, Input, Modal, PageHeader, Spinner, StatusBadge, Table } from "@/components/admin/ui";
import { useToast } from "@/components/admin/Toast";
import { slugify } from "@/lib/utils";

export default function PagesList() {
  const { data, loading, reload } = useApi("/api/admin/pages");
  const [creating, setCreating] = useState(null);
  const [saving, setSaving] = useState(false);
  const toast = useToast();
  const router = useRouter();

  async function create() {
    if (!creating.title.trim()) return toast("Title is required", "error");
    setSaving(true);
    try {
      const { item } = await api("/api/admin/pages", { method: "POST", body: { ...creating, status: "draft" } });
      toast("Page created as draft");
      router.push(`/admin/pages/${item.slug}`);
    } catch (e) {
      toast(e.message, "error");
      setSaving(false);
    }
  }

  const items = data?.items || [];
  const groups = [
    ["Policy & content pages", items.filter((p) => p.type === "custom"), "Privacy, Terms, Shipping, Refund… – click a page to edit its full text. You can also add new pages."],
    ["Store pages", items.filter((p) => p.type === "system"), "Fixed layouts – edit their SEO here. Homepage & About Us content have their own menu items."],
  ];

  return (
    <>
      <PageHeader
        title="Pages & Policies"
        subtitle="Edit policy pages (text & images) and the SEO of every page of the website."
        actions={
          <Button onClick={() => setCreating({ title: "", slug: "" })}>
            <Plus className="h-4 w-4" /> New Page
          </Button>
        }
      />
      {loading && !data ? (
        <Spinner />
      ) : (
        <div className="space-y-6">
          {groups.map(([title, list, sub]) => (
            <Card key={title} title={title} subtitle={sub} padded={false}>
              <Table head={["Page", "Meta title", "SEO", "Status", ""]}>
                {list.map((p) => {
                  const ok = p.seo?.metaTitle && p.seo?.metaDescription;
                  return (
                    <tr key={p.slug} className="hover:bg-slate-50/60">
                      <td className="px-6 py-3">
                        <Link href={`/admin/pages/${p.slug}`} className="flex items-center gap-2 font-semibold text-slate-800 hover:text-pink">
                          {p.type === "system" && <Lock className="h-3.5 w-3.5 text-slate-300" />} {p.title}
                        </Link>
                        <p className="text-xs text-slate-400">{p.path}</p>
                      </td>
                      <td className="max-w-xs truncate px-6 py-3 text-slate-500">
                        {p.seo?.metaTitle || (
                          <span className="text-slate-400 italic">
                            {p.slug === "home" ? "Uses Global SEO title" : `Default: ${p.defaultSeo?.title || p.title} (template applied)`}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-3">{ok ? <Badge color="green">Custom</Badge> : <Badge color="gray">Default</Badge>}</td>
                      <td className="px-6 py-3">
                        <StatusBadge status={p.status} />
                      </td>
                      <td className="px-6 py-3">
                        <div className="flex justify-end gap-1">
                          <a href={p.path} target="_blank" rel="noopener" className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-navy" title="View">
                            <ExternalLink className="h-4 w-4" />
                          </a>
                          <Link href={`/admin/pages/${p.slug}`} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-navy" title="Edit">
                            <Pencil className="h-4 w-4" />
                          </Link>
                          {p.type === "custom" && (
                            <ConfirmDelete
                              message={`Delete “${p.title}”? Built-in policy pages are hidden (set to draft) instead of deleted.`}
                              onConfirm={async () => {
                                await api(`/api/admin/pages/${p.slug}`, { method: "DELETE" });
                                toast("Page removed");
                                reload();
                              }}
                            />
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </Table>
            </Card>
          ))}
        </div>
      )}
      <Modal
        open={!!creating}
        onClose={() => setCreating(null)}
        title="New page"
        size="max-w-lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setCreating(null)}>
              Cancel
            </Button>
            <Button loading={saving} onClick={create}>
              Create & edit
            </Button>
          </>
        }
      >
        {creating && (
          <div className="space-y-4">
            <Field label="Title" required>
              <Input value={creating.title} onChange={(e) => setCreating({ ...creating, title: e.target.value, slug: slugify(e.target.value) })} />
            </Field>
            <Field label="URL" hint={`Page address: /${creating.slug || "your-page"}`}>
              <Input value={creating.slug} onChange={(e) => setCreating({ ...creating, slug: slugify(e.target.value) })} />
            </Field>
          </div>
        )}
      </Modal>
    </>
  );
}
