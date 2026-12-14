"use client";

import Link from "next/link";
import { useState } from "react";
import { ExternalLink, Plus, Save } from "lucide-react";
import { api, useApi } from "@/components/admin/api";
import { Badge, Button, Card, ConfirmDelete, Empty, Field, Input, Modal, PageHeader, Select, Spinner, Table, Tabs, Textarea, Toggle } from "@/components/admin/ui";
import { ImageField } from "@/components/admin/Media";
import { useToast } from "@/components/admin/Toast";
import { SaveBar, bind, useSettings } from "@/components/admin/settings";

function Counter({ v = "", max }) {
  return <span className={`text-xs font-semibold ${v.length > max ? "text-red-500" : "text-slate-400"}`}>{v.length}/{max}</span>;
}

function Global({ s }) {
  const b = bind(s);
  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <Card title="Website" subtitle="Used for canonical URLs, the sitemap and social sharing.">
        <div className="space-y-5">
          <Field label="Website URL" hint="Your live domain, e.g. https://www.lebenehair.com – important for SEO.">
            <Input {...b.input("siteUrl")} placeholder="https://www.lebenehair.com" />
          </Field>
          <Field label={<span className="flex justify-between">Homepage / default title <Counter v={s.value.defaultTitle} max={60} /></span>}>
            <Input {...b.input("defaultTitle")} />
          </Field>
          <Field label="Title template" hint="%s is replaced with the page title, e.g. “Hair Wigs – Lebene”.">
            <Input {...b.input("titleTemplate")} />
          </Field>
          <Field label={<span className="flex justify-between">Default meta description <Counter v={s.value.defaultDescription} max={160} /></span>}>
            <Textarea rows={3} {...b.input("defaultDescription")} />
          </Field>
          <Field label="Default keywords" hint="Comma separated">
            <Input {...b.input("keywords")} />
          </Field>
        </div>
      </Card>
      <Card title="Brand & social sharing">
        <div className="space-y-5">
          <ImageField label="Default share image (Open Graph)" {...b.image("ogImage", { alt: false })} hint="1200×630 recommended. Used when a page has no image." />
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Organization name" hint="For Google's knowledge panel (schema)">
              <Input {...b.input("organizationName")} />
            </Field>
            <Field label="X / Twitter handle">
              <Input {...b.input("twitterHandle")} placeholder="@lebenehair" />
            </Field>
          </div>
          <ImageField label="Organization logo (schema)" {...b.image("organizationLogo", { alt: false })} aspect="aspect-[3/2]" />
        </div>
      </Card>
    </div>
  );
}

function Indexing({ s }) {
  const b = bind(s);
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <Card title="Search engine indexing">
        <div className="space-y-5">
          <Toggle {...b.toggle("allowIndexing")} label="Allow search engines to index the website" description="Turn off only while the site is under construction." />
          {!s.value.allowIndexing && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-600">The whole website is hidden from Google while this is off.</p>}
          <Field label="Blocked paths (robots.txt)" hint="One path per line. Admin, API, cart & checkout are blocked by default.">
            <Textarea rows={6} {...b.input("robotsDisallow")} className="font-mono text-xs" />
          </Field>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" href="/sitemap.xml" target="_blank">
              <ExternalLink className="h-3.5 w-3.5" /> View sitemap.xml
            </Button>
            <Button size="sm" variant="outline" href="/robots.txt" target="_blank">
              <ExternalLink className="h-3.5 w-3.5" /> View robots.txt
            </Button>
          </div>
          <p className="text-xs text-slate-500">Submit <b>{origin}/sitemap.xml</b> in Google Search Console. It updates automatically when you add products, categories, blogs or pages.</p>
        </div>
      </Card>
      <Card title="Site verification" subtitle="Paste only the content=&quot;…&quot; value of the meta tag.">
        <div className="space-y-5">
          <Field label="Google Search Console">
            <Input {...b.input("googleVerification")} />
          </Field>
          <Field label="Bing Webmaster">
            <Input {...b.input("bingVerification")} />
          </Field>
        </div>
      </Card>
    </div>
  );
}

function Analytics({ s }) {
  const b = bind(s);
  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <Card title="Tracking IDs">
        <div className="space-y-5">
          <Field label="Google Analytics 4 measurement ID">
            <Input {...b.input("gaId")} placeholder="G-XXXXXXXXXX" />
          </Field>
          <Field label="Google Tag Manager ID">
            <Input {...b.input("gtmId")} placeholder="GTM-XXXXXXX" />
          </Field>
          <Field label="Meta (Facebook) Pixel ID">
            <Input {...b.input("fbPixelId")} placeholder="123456789012345" />
          </Field>
        </div>
      </Card>
      <Card title="Custom scripts" subtitle="For other tools (chat widgets, Clarity…). Only paste code from trusted sources.">
        <div className="space-y-5">
          <Field label="Inside <head>">
            <Textarea rows={6} {...b.input("headScripts")} className="font-mono text-xs" placeholder="<script>…</script>" />
          </Field>
          <Field label="End of <body>">
            <Textarea rows={6} {...b.input("bodyScripts")} className="font-mono text-xs" />
          </Field>
        </div>
      </Card>
    </div>
  );
}

function Redirects() {
  const toast = useToast();
  const { data, loading, reload } = useApi("/api/admin/redirects?limit=500");
  const [edit, setEdit] = useState(null);
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    try {
      if (edit._id) await api(`/api/admin/redirects/${edit._id}`, { method: "PUT", body: edit });
      else await api("/api/admin/redirects", { method: "POST", body: edit });
      toast("Redirect saved (live within a minute)");
      setEdit(null);
      reload();
    } catch (e) {
      toast(e.message, "error");
    }
    setSaving(false);
  }

  return (
    <Card
      title="301 / 302 redirects"
      subtitle="Send old URLs (e.g. from the previous website) to new pages without losing Google ranking."
      padded={false}
      actions={
        <Button size="sm" onClick={() => setEdit({ from: "", to: "", type: 301, isActive: true })}>
          <Plus className="h-4 w-4" /> Add redirect
        </Button>
      }
    >
      {loading && !data ? (
        <Spinner />
      ) : !data?.items?.length ? (
        <Empty title="No redirects yet" text="Add one when you change a page URL or remove a product." />
      ) : (
        <Table head={["From", "To", "Type", "Status", ""]}>
          {data.items.map((r) => (
            <tr key={r._id} className="hover:bg-slate-50/60">
              <td className="px-6 py-3 font-mono text-xs">{r.from}</td>
              <td className="max-w-xs truncate px-6 py-3 font-mono text-xs">{r.to}</td>
              <td className="px-6 py-3">
                <Badge color="blue">{r.type}</Badge>
              </td>
              <td className="px-6 py-3">{r.isActive ? <Badge color="green">Active</Badge> : <Badge>Off</Badge>}</td>
              <td className="px-6 py-3 text-right">
                <Button size="sm" variant="ghost" onClick={() => setEdit(r)}>
                  Edit
                </Button>
                <ConfirmDelete
                  onConfirm={async () => {
                    await api(`/api/admin/redirects/${r._id}`, { method: "DELETE" });
                    reload();
                  }}
                />
              </td>
            </tr>
          ))}
        </Table>
      )}
      <Modal
        open={!!edit}
        onClose={() => setEdit(null)}
        title={edit?._id ? "Edit redirect" : "New redirect"}
        size="max-w-lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setEdit(null)}>
              Cancel
            </Button>
            <Button loading={saving} onClick={save}>
              <Save className="h-4 w-4" /> Save
            </Button>
          </>
        }
      >
        {edit && (
          <div className="space-y-4">
            <Field label="Old URL / path" hint="e.g. /product/old-name or the full old URL">
              <Input value={edit.from} onChange={(e) => setEdit({ ...edit, from: e.target.value })} />
            </Field>
            <Field label="New URL / path">
              <Input value={edit.to} onChange={(e) => setEdit({ ...edit, to: e.target.value })} placeholder="/product/new-name" />
            </Field>
            <Field label="Type">
              <Select value={edit.type} onChange={(e) => setEdit({ ...edit, type: Number(e.target.value) })}>
                <option value={301}>301 – Permanent (best for SEO)</option>
                <option value={302}>302 – Temporary</option>
              </Select>
            </Field>
            <Toggle checked={edit.isActive} onChange={(v) => setEdit({ ...edit, isActive: v })} label="Active" />
          </div>
        )}
      </Modal>
    </Card>
  );
}

export default function SeoView() {
  const [tab, setTab] = useState("global");
  const s = useSettings("seo");
  const ready = s.value;
  return (
    <>
      <PageHeader
        title="SEO & Analytics"
        subtitle="Site-wide SEO. Per-page meta tags are edited on each product, category, blog and page."
        actions={
          <Button variant="outline" href="/admin/pages">
            Edit page meta tags
          </Button>
        }
      />
      <Tabs
        tabs={[
          { key: "global", label: "Global SEO" },
          { key: "indexing", label: "Indexing & Sitemap" },
          { key: "analytics", label: "Analytics & Scripts" },
          { key: "redirects", label: "Redirects" },
        ]}
        active={tab}
        onChange={setTab}
      />
      {tab === "redirects" ? (
        <Redirects />
      ) : !ready ? (
        s.error ? <Card><p className="text-sm text-red-600">{s.error}</p></Card> : <Spinner />
      ) : (
        <>
          {tab === "global" && <Global s={s} />}
          {tab === "indexing" && <Indexing s={s} />}
          {tab === "analytics" && <Analytics s={s} />}
          <SaveBar s={s} />
        </>
      )}
      <p className="mt-6 text-xs text-slate-400">
        Tip: edit each product&apos;s SEO from <Link href="/admin/products" className="text-pink">Products</Link>, and categories from{" "}
        <Link href="/admin/categories" className="text-pink">Categories</Link>.
      </p>
    </>
  );
}
