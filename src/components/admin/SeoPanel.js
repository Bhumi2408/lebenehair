"use client";

import { useSyncExternalStore } from "react";
import { Globe, Search } from "lucide-react";
import { Field, Input, Textarea, Toggle } from "./ui";
import { ImageField } from "./Media";
import { useApi } from "./api";

function Counter({ value = "", min, max }) {
  const n = value.length;
  const color = !n ? "text-slate-400" : n < min ? "text-amber-500" : n > max ? "text-red-500" : "text-emerald-600";
  return (
    <span className={`text-xs font-semibold ${color}`}>
      {n} / {max}
    </span>
  );
}

/**
 * SEO editor used for products, categories, blogs and pages.
 * value: { metaTitle, metaDescription, keywords, canonical, ogImage, noindex, schema }
 */
export default function SeoPanel({ value = {}, onChange, fallbackTitle = "", fallbackDescription = "", path = "/", showSchema = true }) {
  const set = (k) => (v) => onChange({ ...value, [k]: v?.target ? v.target.value : v });
  // Preview exactly what the website will output, using the global SEO settings.
  const site = useApi("/api/admin/settings/seo").data?.value || {};
  const template = site.titleTemplate || "%s – Lebene";
  const withTemplate = fallbackTitle ? template.replace("%s", fallbackTitle) : site.defaultTitle || "Page title";
  const title = value.metaTitle || withTemplate;
  const desc = value.metaDescription || fallbackDescription || site.defaultDescription || "Add a meta description to control how this page appears on Google.";
  // Same value on server and first client render (avoids a hydration mismatch).
  const host = useSyncExternalStore(
    () => () => {},
    () => window.location.host,
    () => "your-website.com"
  );

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
        <p className="mb-3 flex items-center gap-2 text-xs font-bold tracking-wider text-slate-500 uppercase">
          <Search className="h-3.5 w-3.5" /> Google preview
        </p>
        <div className="rounded-xl bg-white p-4 shadow-sm">
          <p className="flex items-center gap-2 text-xs text-slate-600">
            <span className="grid h-6 w-6 place-items-center rounded-full bg-slate-100">
              <Globe className="h-3.5 w-3.5" />
            </span>
            {host}
            {path}
          </p>
          <p className="mt-1 line-clamp-1 text-lg leading-snug text-[#1a0dab]">{title}</p>
          <p className="line-clamp-2 text-sm text-[#4d5156]">{desc}</p>
        </div>
      </div>

      <Field label={<span className="flex justify-between">Meta title <Counter value={value.metaTitle} min={30} max={60} /></span>} hint="Ideal: 50–60 characters. Leave empty to use the default title.">
        <Input value={value.metaTitle || ""} onChange={set("metaTitle")} placeholder={withTemplate} />
      </Field>
      <Field
        label={<span className="flex justify-between">Meta description <Counter value={value.metaDescription} min={70} max={160} /></span>}
        hint="Ideal: 120–160 characters. Include your main keyword and a call to action."
      >
        <Textarea rows={3} value={value.metaDescription || ""} onChange={set("metaDescription")} placeholder={fallbackDescription || site.defaultDescription} />
      </Field>
      <Field label="Focus keywords" hint="Comma separated, e.g. hair topper, clip in hair extension">
        <Input value={value.keywords || ""} onChange={set("keywords")} />
      </Field>
      <div className="grid gap-5 md:grid-cols-2">
        <Field label="Canonical URL" hint="Optional. Leave empty to use this page's own URL.">
          <Input value={value.canonical || ""} onChange={set("canonical")} placeholder={path} />
        </Field>
        <div className="pt-6">
          <Toggle
            checked={!!value.noindex}
            onChange={set("noindex")}
            label="Hide from search engines (noindex)"
            description="Page won't appear on Google and is removed from the sitemap."
          />
        </div>
      </div>
      <ImageField label="Social share image (Open Graph)" value={value.ogImage} onChange={set("ogImage")} hint="1200×630 recommended. Defaults to the main image." />
      {showSchema && (
        <Field label="Custom schema (JSON-LD)" hint="Advanced & optional. Paste JSON only (without <script> tags). Product/Article/Breadcrumb schema is added automatically.">
          <Textarea rows={4} className="font-mono text-xs" value={value.schema || ""} onChange={set("schema")} placeholder='{"@context":"https://schema.org", ...}' />
        </Field>
      )}
    </div>
  );
}
