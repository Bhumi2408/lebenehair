"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ExternalLink, Save } from "lucide-react";
import { api } from "@/components/admin/api";
import { Button, Card, Field, Input, PageHeader, Select, Spinner, Tabs, Textarea } from "@/components/admin/ui";
import { ImageField } from "@/components/admin/Media";
import RichEditor from "@/components/admin/RichEditor";
import SeoPanel from "@/components/admin/SeoPanel";
import { useToast } from "@/components/admin/Toast";
import { EM_HINT, ObjectList, SaveBar, StringList, bind, useSettings } from "@/components/admin/settings";
import { stripHtml, truncate } from "@/lib/utils";

const NOTES = {
  home: "Leave these fields empty to use SEO & Analytics → Global SEO (homepage title & description). Fill them to override only the homepage.",
  shop: "Shop banners and products-per-page are in Settings → Shop Page.",
  blog: "Blog posts have their own SEO fields in Blog Posts.",
  cart: "Cart, checkout, wishlist and account pages are hidden from Google by default (noindex).",
};

function AboutContent() {
  const s = useSettings("about");
  if (!s.value) return s.error ? <p className="text-sm text-red-600">{s.error}</p> : <Spinner />;
  const b = bind(s);
  const imgs = s.value.inlineImages || [];
  return (
    <div className="space-y-6">
      <Card title="Banner & intro">
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="space-y-5">
            <Field label="Banner title">
              <Input {...b.input("bannerTitle")} />
            </Field>
            <Field label="Small heading">
              <Input {...b.input("eyebrow")} />
            </Field>
            <Field label="Big heading" hint="Write [img1] and [img2] where the two small photos should appear.">
              <Textarea rows={3} {...b.input("heading")} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Button text">
                <Input {...b.input("buttonText")} />
              </Field>
              <Field label="Button link">
                <Input {...b.input("buttonLink")} />
              </Field>
            </div>
          </div>
          <div className="space-y-4">
            <ImageField label="Banner background" {...b.image("bannerImage")} />
            <div className="grid grid-cols-2 gap-3">
              {[0, 1].map((i) => (
                <ImageField
                  key={i}
                  label={`[img${i + 1}]`}
                  aspect="aspect-square"
                  value={imgs[i] || ""}
                  onChange={(v) => {
                    const next = [...imgs];
                    next[i] = v;
                    s.set("inlineImages", next);
                  }}
                />
              ))}
            </div>
          </div>
        </div>
        <div className="mt-6">
          <span className="mb-2 block text-[13px] font-semibold text-slate-700">Stats</span>
          <ObjectList
            value={s.value.stats}
            onChange={(v) => s.set("stats", v)}
            addLabel="Add stat"
            title={(x, i) => x.value || `Stat ${i + 1}`}
            fields={[
              { key: "value", label: "Number", placeholder: "8K" },
              { key: "label", label: "Label", placeholder: "Happy clients" },
            ]}
          />
        </div>
      </Card>
      <Card title="Blue story section">
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="space-y-5">
            <Field label="Heading">
              <Input {...b.input("storyHeading")} />
            </Field>
            <div>
              <span className="mb-1.5 block text-[13px] font-semibold text-slate-700">Paragraphs</span>
              <StringList textarea value={s.value.storyParagraphs} onChange={(v) => s.set("storyParagraphs", v)} addLabel="Add paragraph" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Button text">
                <Input {...b.input("storyButtonText")} />
              </Field>
              <Field label="Button link">
                <Input {...b.input("storyButtonLink")} />
              </Field>
            </div>
          </div>
          <ImageField label="Image" {...b.image("storyImage")} aspect="aspect-square" />
        </div>
      </Card>
      <Card title="Leadership">
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="space-y-5">
            <Field label="Small heading">
              <Input {...b.input("leadershipEyebrow")} />
            </Field>
            <Field label="Text">
              <Textarea rows={4} {...b.input("leadershipText")} />
            </Field>
            <Field label="Second small heading">
              <Input {...b.input("futureEyebrow")} />
            </Field>
            <Field label="Second text">
              <Textarea rows={3} {...b.input("futureText")} />
            </Field>
            <StringList value={s.value.values} onChange={(v) => s.set("values", v)} addLabel="Add value" />
          </div>
          <ImageField label="Image" {...b.image("leadershipImage")} />
        </div>
      </Card>
      <Card title="FAQ">
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="space-y-5">
            <Field label="Small heading">
              <Input {...b.input("faqEyebrow")} />
            </Field>
            <Field label="Heading" hint={EM_HINT}>
              <Input {...b.input("faqHeading")} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Contact box heading">
                <Input {...b.input("ctaHeading")} />
              </Field>
              <Field label="Contact box text">
                <Input {...b.input("ctaText")} />
              </Field>
            </div>
          </div>
          <ImageField label="Image" {...b.image("faqImage")} />
        </div>
        <div className="mt-6">
          <ObjectList
            value={s.value.faqs}
            onChange={(v) => s.set("faqs", v)}
            addLabel="Add question"
            cols={1}
            title={(x, i) => x.q || `Question ${i + 1}`}
            fields={[
              { key: "q", label: "Question" },
              { key: "a", label: "Answer", type: "textarea", rows: 2 },
            ]}
          />
        </div>
      </Card>
      <SaveBar s={s} label="Save About page" />
    </div>
  );
}

export default function PageEditor({ slug }) {
  const toast = useToast();
  const router = useRouter();
  const [page, setPage] = useState(null);
  const [tab, setTab] = useState(slug === "about-us" ? "content" : "seo");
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
            {!(isAbout && tab === "content") && (
              <Button loading={saving} onClick={save}>
                <Save className="h-4 w-4" /> Save
              </Button>
            )}
          </>
        }
      />
      {NOTES[slug] && <p className="mb-5 rounded-xl bg-blue-50 p-3 text-sm text-blue-800">{NOTES[slug]}</p>}
      {tabs.length > 1 && <Tabs tabs={tabs} active={tab} onChange={setTab} />}

      {tab === "content" && isAbout && <AboutContent />}

      {tab === "content" && !isSystem && (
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

      {tab === "seo" && (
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
