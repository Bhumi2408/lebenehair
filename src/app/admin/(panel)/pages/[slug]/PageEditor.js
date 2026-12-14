"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ExternalLink, Save } from "lucide-react";
import { api } from "@/components/admin/api";
import { Button, Card, Field, Input, PageHeader, Select, Spinner, Tabs } from "@/components/admin/ui";
import RichEditor from "@/components/admin/RichEditor";
import SeoPanel from "@/components/admin/SeoPanel";
import { useToast } from "@/components/admin/Toast";
import { AboutContent } from "../../about/AboutView";
import { stripHtml, truncate } from "@/lib/utils";

const NOTES = {
  home: "Leave these fields empty to use SEO & Analytics → Global SEO (homepage title & description). Fill them to override only the homepage.",
  shop: "Shop banners and products-per-page are in Settings → Shop Page.",
  blog: "Blog posts have their own SEO fields in Blog Posts.",
  cart: "Cart, checkout, wishlist and account pages are hidden from Google by default (noindex).",
};

export default function PageEditor({ slug }) {
  const toast = useToast();
  const router = useRouter();
  const [page, setPage] = useState(null);
  // Policy / custom pages and About Us open on their content; other store pages only have SEO.
  const [tab, setTab] = useState("content");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api(`/api/admin/pages/${slug}`)
      .then(({ item }) => setPage({ ...item, seo: item.seo || {} }))
      .catch((e) => {
        toast(e.message, "error");
        router.push("/admin/pages");
      });
  }, [slug, router, toast]);

  if (!page) return <Spinner />;
  const isSystem = page.type === "system";
  const isAbout = slug === "about-us";

  async function save() {
    setSaving(true);
    try {
      const body = { title: page.title, seo: page.seo, status: page.status };
      if (!isSystem) body.content = page.content;
      const { item } = await api(`/api/admin/pages/${slug}`, { method: "PUT", body });
      setPage((p) => ({ ...p, ...item, path: p.path }));
      toast("Page saved");
    } catch (e) {
      toast(e.message, "error");
    }
    setSaving(false);
  }

  const tabs = [
    ...(isAbout ? [{ key: "content", label: "Page Content" }] : []),
    ...(!isSystem ? [{ key: "content", label: "Content" }] : []),
    { key: "seo", label: "SEO" },
  ];
  const active = tabs.some((t) => t.key === tab) ? tab : "seo";

  return (
    <>
      <PageHeader
        back="/admin/pages"
        title={page.title}
        subtitle={page.path}
        actions={
          <>
            <Button variant="outline" href={page.path} target="_blank">
              <ExternalLink className="h-4 w-4" /> View
            </Button>
            {!(isAbout && active === "content") && (
              <Button loading={saving} onClick={save}>
                <Save className="h-4 w-4" /> Save
              </Button>
            )}
          </>
        }
      />
      {NOTES[slug] && <p className="mb-5 rounded-xl bg-blue-50 p-3 text-sm text-blue-800">{NOTES[slug]}</p>}
      {tabs.length > 1 && <Tabs tabs={tabs} active={active} onChange={setTab} />}

      {active === "content" && isAbout && <AboutContent />}

      {active === "content" && !isSystem && (
        <div className="grid gap-6 xl:grid-cols-[1fr_300px]">
          <Card>
            <div className="space-y-5">
              <Field label="Title">
                <Input value={page.title} onChange={(e) => setPage({ ...page, title: e.target.value })} />
              </Field>
              <RichEditor value={page.content || ""} onChange={(v) => setPage((p) => ({ ...p, content: v }))} minHeight={420} />
            </div>
          </Card>
          <Card title="Publish">
            <Field label="Status">
              <Select value={page.status} onChange={(e) => setPage({ ...page, status: e.target.value })}>
                <option value="published">Published</option>
                <option value="draft">Draft (hidden)</option>
              </Select>
            </Field>
            <Button loading={saving} onClick={save} className="mt-5 w-full">
              <Save className="h-4 w-4" /> Save page
            </Button>
          </Card>
        </div>
      )}

      {active === "seo" && (
        <Card title="Search engine optimisation">
          <SeoPanel
            value={page.seo}
            onChange={(seo) => setPage((p) => ({ ...p, seo }))}
            fallbackTitle={page.defaultSeo?.title || (slug === "home" ? "" : page.title)}
            fallbackDescription={page.defaultSeo?.description || truncate(stripHtml(page.content || ""), 160)}
            path={page.path}
          />
          <div className="mt-6 flex justify-end">
            <Button loading={saving} onClick={save}>
              <Save className="h-4 w-4" /> Save SEO
            </Button>
          </div>
        </Card>
      )}
    </>
  );
}
