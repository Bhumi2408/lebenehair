"use client";

import Link from "next/link";
import { useState } from "react";
import { ExternalLink, Info } from "lucide-react";
import { useApi } from "@/components/admin/api";
import { Button, Card, Field, Input, PageHeader, Select, Spinner, Tabs, Textarea, Toggle } from "@/components/admin/ui";
import { ImageField } from "@/components/admin/Media";
import { EM_HINT, ObjectList, SaveBar, StringList, bind, toArray, useSettings, withAt } from "@/components/admin/settings";
import { ICON_NAMES } from "@/components/site/FeatureIcon";

const SECTIONS = [
  ["why", "Top banner – Why LeBene", "Hero with features carousel"],
  ["marquee", "Scrolling words strip", "Paraben-Free · Color-Safe …"],
  ["about", "About us", "Two oval photos + text"],
  ["chosen", "Top Personalized Products", "Category tabs with products"],
  ["experience", "Industry experience", "Blue section"],
  ["signature", "Signature Collection", "Products marked Featured"],
  ["spotlight", "Deal of the Week", "One product with countdown"],
  ["trending", "Trending Products", "Products marked Trending"],
  ["banner", "“Because Good Hair…” banner", "Next to trending products"],
  ["leadership", "Leadership", "Image + values"],
  ["beforeAfter", "Before / After results", "Comparison sliders"],
  ["faq", "FAQ", "Questions + contact box"],
  ["contact", "Contact form", "Pink enquiry form"],
  ["testimonials", "Client reviews", "Review cards"],
  ["blogs", "Latest blog posts", "Off on the original design"],
  ["hero", "Image slider (extra)", "Optional full-screen slider above everything"],
];

function Note({ children }) {
  return (
    <p className="mb-5 flex gap-2 rounded-xl bg-blue-50 p-3 text-sm text-blue-800">
      <Info className="mt-0.5 h-4 w-4 shrink-0" /> <span>{children}</span>
    </p>
  );
}

function Heading({ b, path, label = "Heading" }) {
  return (
    <Field label={label} hint={EM_HINT}>
      <Input {...b.input(path)} />
    </Field>
  );
}

function ButtonFields({ b, base }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Button text" hint="Empty = hide button">
        <Input {...b.input(`${base}.buttonText`)} />
      </Field>
      <Field label="Button link">
        <Input {...b.input(`${base}.buttonLink`)} />
      </Field>
    </div>
  );
}

function SectionsTab({ s }) {
  const b = bind(s);
  return (
    <Card title="Show / hide sections" subtitle="Sections appear on the homepage in this order.">
      <div className="grid gap-x-10 gap-y-5 md:grid-cols-2">
        {SECTIONS.map(([k, label, desc]) => (
          <Toggle key={k} {...b.toggle(`sections.${k}`)} label={label} description={desc} />
        ))}
      </div>
    </Card>
  );
}

function TopTab({ s }) {
  const b = bind(s);
  return (
    <div className="space-y-6">
      <Card title="Top banner (Why LeBene)">
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="space-y-5">
            <Field label="Small heading">
              <Input {...b.input("why.eyebrow")} />
            </Field>
            <Heading b={b} path="why.heading" label="Main heading (H1 – important for SEO)" />
            <Field label="Text" hint="Press Enter for a new line">
              <Textarea rows={3} {...b.input("why.text")} />
            </Field>
            <ButtonFields b={b} base="why" />
          </div>
          <ImageField label="Background image" {...b.image("why.image")} />
        </div>
      </Card>
      <Card title="Feature slides">
        <ObjectList
          value={s.value.why?.features}
          onChange={(v) => s.set("why.features", v)}
          addLabel="Add feature"
          newItem={{ icon: "sparkles", title: "", text: "" }}
          title={(x, i) => x.title || `Feature ${i + 1}`}
          cols={3}
          fields={[
            { key: "icon", label: "Icon", type: "select", options: ICON_NAMES },
            { key: "title", label: "Title" },
            { key: "text", label: "Text" },
          ]}
        />
      </Card>
      <Card title="Scrolling words strip">
        <StringList value={s.value.marquee} onChange={(v) => s.set("marquee", v)} addLabel="Add word" />
      </Card>
      <Card title="Image slider (optional)" subtitle="Only shown when “Image slider (extra)” is switched on in Sections.">
        <ObjectList
          value={s.value.heroSlides}
          onChange={(v) => s.set("heroSlides", v)}
          addLabel="Add slide"
          title={(x, i) => x.heading || `Slide ${i + 1}`}
          fields={[
            { key: "image", label: "Image", type: "image", span: "full" },
            { key: "eyebrow", label: "Small heading" },
            { key: "heading", label: "Heading" },
            { key: "subheading", label: "Text", span: "full" },
            { key: "buttonText", label: "Button text" },
            { key: "buttonLink", label: "Button link" },
          ]}
        />
      </Card>
    </div>
  );
}

function AboutTab({ s }) {
  const b = bind(s);
  const imgs = s.value.about?.images || [];
  const alts = toArray(s.value.about?.imagesAlt);
  return (
    <Card title="About us section">
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-5">
          <Field label="Small heading">
            <Input {...b.input("about.eyebrow")} />
          </Field>
          <Heading b={b} path="about.heading" />
          <div>
            <span className="mb-1.5 block text-[13px] font-semibold text-slate-700">Paragraphs</span>
            <StringList textarea value={s.value.about?.paragraphs} onChange={(v) => s.set("about.paragraphs", v)} addLabel="Add paragraph" />
          </div>
          <ButtonFields b={b} base="about" />
        </div>
        <div className="grid grid-cols-2 gap-4 self-start">
          {[0, 1].map((i) => (
            <ImageField
              key={i}
              label={`Oval photo ${i + 1}`}
              aspect="aspect-[2/3]"
              value={imgs[i] || ""}
              onChange={(v, libAlt) => {
                const next = [...imgs];
                next[i] = v;
                s.set("about.images", next.filter((x, j) => x || j < 2));
                if (libAlt && !alts[i]) s.set("about.imagesAlt", withAt(alts, i, libAlt));
              }}
              alt={alts[i] || ""}
              onAltChange={(v) => s.set("about.imagesAlt", withAt(alts, i, v))}
            />
          ))}
        </div>
      </div>
    </Card>
  );
}

function ProductsTab({ s }) {
  const b = bind(s);
  return (
    <div className="space-y-6">
      <Note>
        Products in these sections are picked automatically. Mark products as <b>Trending</b> or <b>Featured</b> from{" "}
        <Link href="/admin/products" className="font-semibold underline">
          Products
        </Link>{" "}
        (flame / star buttons). Category tabs use categories with “On homepage” switched on.
      </Note>
      <div className="grid gap-6 xl:grid-cols-3">
        <Card title="Top Personalized Products">
          <div className="space-y-4">
            <Field label="Small heading">
              <Input {...b.input("chosen.eyebrow")} />
            </Field>
            <Heading b={b} path="chosen.heading" />
            <Field label="Products per tab">
              <Input {...b.number("chosen.perTab")} min="1" max="24" />
            </Field>
          </div>
        </Card>
        <Card title="Signature Collection (Featured)">
          <div className="space-y-4">
            <Field label="Small heading">
              <Input {...b.input("signature.eyebrow")} />
            </Field>
            <Heading b={b} path="signature.heading" />
            <Field label="How many products">
              <Input {...b.number("signature.limit")} min="1" max="24" />
            </Field>
          </div>
        </Card>
        <Card title="Trending Products">
          <div className="space-y-4">
            <Field label="Small heading">
              <Input {...b.input("trending.eyebrow")} />
            </Field>
            <Heading b={b} path="trending.heading" />
            <Field label="How many products">
              <Input {...b.number("trending.limit")} min="1" max="12" />
            </Field>
            <ButtonFields b={b} base="trending" />
          </div>
        </Card>
      </div>
    </div>
  );
}

function SpotlightTab({ s }) {
  const b = bind(s);
  const products = useApi("/api/admin/products?limit=500&status=published");
  const toLocal = (v) => (v ? new Date(new Date(v).getTime() - new Date(v).getTimezoneOffset() * 60000).toISOString().slice(0, 16) : "");
  return (
    <Card title="Deal of the Week" subtitle="Shows one product with a countdown timer.">
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-5">
          <Field label="Product" hint="Empty = first Trending product">
            <Select {...b.input("spotlight.productSlug")}>
              <option value="">— Automatic (first trending product) —</option>
              {(products.data?.items || []).map((p) => (
                <option key={p._id} value={p.slug}>
                  {p.name}
                </option>
              ))}
            </Select>
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Small label" hint="Empty = product category">
              <Input {...b.input("spotlight.label")} />
            </Field>
            <Field label="Title" hint="Empty = product name">
              <Input {...b.input("spotlight.heading")} />
            </Field>
          </div>
          <Field label="Subheading">
            <Input {...b.input("spotlight.subheading")} />
          </Field>
          <Field label="Description" hint="Empty = product short description">
            <Textarea rows={3} {...b.input("spotlight.description")} />
          </Field>
          <Field label="Offer ends at" hint="Empty or past date = automatic rolling 30-day countdown">
            <Input
              type="datetime-local"
              value={toLocal(s.value.spotlight?.offerEndsAt)}
              onChange={(e) => s.set("spotlight.offerEndsAt", e.target.value ? new Date(e.target.value).toISOString() : "")}
            />
          </Field>
        </div>
        <div className="space-y-5">
          <ImageField label="Section background" {...b.image("spotlight.background")} hint="Shown faintly behind the blue colour" />
          <div>
            <span className="mb-1.5 block text-[13px] font-semibold text-slate-700">Gallery images</span>
            <p className="mb-2 text-xs text-slate-400">Empty = product images</p>
            <StringList value={s.value.spotlight?.images} onChange={(v) => s.set("spotlight.images", v)} placeholder="/uploads/… or image URL" addLabel="Add image URL" />
          </div>
        </div>
      </div>
    </Card>
  );
}

function StoryTab({ s }) {
  const b = bind(s);
  return (
    <div className="space-y-6">
      <Card title="Industry experience (blue section)">
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="space-y-5">
            <Field label="Small heading">
              <Input {...b.input("experience.eyebrow")} />
            </Field>
            <div>
              <span className="mb-1.5 block text-[13px] font-semibold text-slate-700">Paragraphs</span>
              <StringList textarea value={s.value.experience?.paragraphs} onChange={(v) => s.set("experience.paragraphs", v)} addLabel="Add paragraph" />
            </div>
            <ButtonFields b={b} base="experience" />
          </div>
          <div className="space-y-5">
            <ImageField label="Image" {...b.image("experience.image")} aspect="aspect-square" />
            <ImageField label="Faint background" {...b.image("experience.background")} />
          </div>
        </div>
      </Card>
      <Card title="“Because Good Hair…” banner">
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="space-y-5">
            <Field label="Heading">
              <Input {...b.input("banner.heading")} />
            </Field>
            <Field label="Text">
              <Textarea rows={2} {...b.input("banner.text")} />
            </Field>
            <ButtonFields b={b} base="banner" />
          </div>
          <ImageField label="Image" {...b.image("banner.image")} aspect="aspect-[3/4]" />
        </div>
      </Card>
      <Card title="Leadership">
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="space-y-5">
            <Field label="Small heading">
              <Input {...b.input("leadership.eyebrow")} />
            </Field>
            <Field label="Text">
              <Textarea rows={4} {...b.input("leadership.text")} />
            </Field>
            <Field label="Second small heading">
              <Input {...b.input("leadership.eyebrow2")} />
            </Field>
            <Field label="Second text">
              <Textarea rows={3} {...b.input("leadership.text2")} />
            </Field>
            <div>
              <span className="mb-1.5 block text-[13px] font-semibold text-slate-700">Values (with icons)</span>
              <StringList value={s.value.leadership?.values} onChange={(v) => s.set("leadership.values", v)} addLabel="Add value" />
            </div>
          </div>
          <ImageField label="Image" {...b.image("leadership.image")} />
        </div>
      </Card>
    </div>
  );
}

function ResultsTab({ s }) {
  const b = bind(s);
  return (
    <div className="space-y-6">
      <Card title="Before / After">
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="space-y-5">
            <Field label="Small heading">
              <Input {...b.input("beforeAfter.eyebrow")} />
            </Field>
            <Heading b={b} path="beforeAfter.heading" />
          </div>
          <ImageField label="Faint background" {...b.image("beforeAfter.background")} />
        </div>
        <div className="mt-6">
          <ObjectList
            value={s.value.beforeAfter?.pairs}
            onChange={(v) => s.set("beforeAfter.pairs", v)}
            addLabel="Add comparison"
            title={(_, i) => `Comparison ${i + 1}`}
            fields={[
              { key: "before", label: "Before", type: "image", aspect: "aspect-[4/5]" },
              { key: "after", label: "After", type: "image", aspect: "aspect-[4/5]" },
            ]}
          />
        </div>
      </Card>
      <Card title="FAQ" subtitle="Also added as FAQ schema for Google rich results.">
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="space-y-5">
            <Field label="Small heading">
              <Input {...b.input("faq.eyebrow")} />
            </Field>
            <Heading b={b} path="faq.heading" />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Contact box heading">
                <Input {...b.input("faq.ctaHeading")} />
              </Field>
              <Field label="Contact box text">
                <Input {...b.input("faq.ctaText")} />
              </Field>
            </div>
          </div>
          <ImageField label="Image" {...b.image("faq.image")} />
        </div>
        <div className="mt-6">
          <ObjectList
            value={s.value.faq?.items}
            onChange={(v) => s.set("faq.items", v)}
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
    </div>
  );
}

function ContactTab({ s }) {
  const b = bind(s);
  return (
    <div className="space-y-6">
      <Card title="Contact form section">
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="space-y-5">
            <Field label="Small heading">
              <Input {...b.input("contact.eyebrow")} />
            </Field>
            <Heading b={b} path="contact.heading" />
            <p className="text-xs text-slate-500">
              Messages arrive in{" "}
              <Link href="/admin/enquiries" className="font-semibold text-pink">
                Enquiries
              </Link>
              .
            </p>
          </div>
          <ImageField label="Photo" {...b.image("contact.image")} aspect="aspect-[3/4]" />
        </div>
      </Card>
      <Card title="Client reviews">
        <div className="mb-5 grid gap-4 sm:grid-cols-2">
          <Field label="Small heading">
            <Input {...b.input("testimonials.eyebrow")} />
          </Field>
          <Heading b={b} path="testimonials.heading" />
        </div>
        <ObjectList
          value={s.value.testimonials?.items}
          onChange={(v) => s.set("testimonials.items", v)}
          addLabel="Add review"
          newItem={{ name: "", rating: 5, text: "" }}
          title={(x, i) => x.name || `Review ${i + 1}`}
          fields={[
            { key: "name", label: "Name" },
            { key: "rating", label: "Rating (1-5)", type: "number" },
            { key: "text", label: "Review", type: "textarea", span: "full" },
          ]}
        />
      </Card>
      <Card title="Latest blog posts section">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Small heading">
            <Input {...b.input("blogs.eyebrow")} />
          </Field>
          <Heading b={b} path="blogs.heading" />
          <Field label="Number of posts">
            <Input {...b.number("blogs.limit")} min="1" max="6" />
          </Field>
        </div>
      </Card>
    </div>
  );
}

const TABS = [
  { key: "sections", label: "Sections", C: SectionsTab },
  { key: "top", label: "Top Banner", C: TopTab },
  { key: "about", label: "About", C: AboutTab },
  { key: "products", label: "Products", C: ProductsTab },
  { key: "spotlight", label: "Deal of the Week", C: SpotlightTab },
  { key: "story", label: "Experience & Leadership", C: StoryTab },
  { key: "results", label: "Results & FAQ", C: ResultsTab },
  { key: "contact", label: "Contact & Reviews", C: ContactTab },
];

export default function HomepageView() {
  const [tab, setTab] = useState("sections");
  const s = useSettings("home");
  const Current = TABS.find((t) => t.key === tab).C;
  return (
    <>
      <PageHeader
        title="Homepage"
        subtitle="Edit every section of the homepage. Changes go live as soon as you save."
        actions={
          <Button variant="outline" href="/" target="_blank">
            <ExternalLink className="h-4 w-4" /> View homepage
          </Button>
        }
      />
      <Tabs tabs={TABS} active={tab} onChange={setTab} />
      {!s.value ? (
        s.error ? (
          <Card>
            <p className="text-sm text-red-600">{s.error}</p>
          </Card>
        ) : (
          <Spinner />
        )
      ) : (
        <>
          <Current s={s} />
          <SaveBar s={s} label="Save homepage" />
        </>
      )}
    </>
  );
}
