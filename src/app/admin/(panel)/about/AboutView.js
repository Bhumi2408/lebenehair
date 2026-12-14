"use client";

import { ExternalLink, Search } from "lucide-react";
import { Button, Card, Field, Input, PageHeader, Spinner, Textarea } from "@/components/admin/ui";
import { ImageField } from "@/components/admin/Media";
import { EM_HINT, ObjectList, SaveBar, StringList, bind, toArray, useSettings, withAt } from "@/components/admin/settings";

export function AboutContent() {
  const s = useSettings("about");
  if (!s.value) return s.error ? <p className="text-sm text-red-600">{s.error}</p> : <Spinner />;
  const b = bind(s);
  const imgs = s.value.inlineImages || [];
  const alts = toArray(s.value.inlineImagesAlt);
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
                  onChange={(v, libAlt) => {
                    const next = [...imgs];
                    next[i] = v;
                    s.set("inlineImages", next);
                    if (libAlt && !alts[i]) s.set("inlineImagesAlt", withAt(alts, i, libAlt));
                  }}
                  alt={alts[i] || ""}
                  onAltChange={(v) => s.set("inlineImagesAlt", withAt(alts, i, v))}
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

export default function AboutView() {
  return (
    <>
      <PageHeader
        title="About Us Page"
        subtitle="Text, photos (with alt text), stats and FAQs of the About Us page. Changes go live as soon as you save."
        actions={
          <>
            <Button variant="outline" href="/admin/pages/about-us">
              <Search className="h-4 w-4" /> SEO
            </Button>
            <Button variant="outline" href="/about-us" target="_blank">
              <ExternalLink className="h-4 w-4" /> View
            </Button>
          </>
        }
      />
      <AboutContent />
    </>
  );
}
