import "server-only";
import { getPage, getSettings } from "./data";
import { stripHtml, truncate } from "./utils";
import { DEFAULT_PAGE_SEO } from "./defaults";

export async function getSiteUrl() {
  const seo = await getSettings("seo");
  return (seo.siteUrl || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
}

export function absUrl(siteUrl, path = "/") {
  if (!path) return siteUrl;
  if (/^https?:\/\//i.test(path)) return path;
  return siteUrl + (path.startsWith("/") ? path : "/" + path);
}

/**
 * Build a Next.js Metadata object from an admin-managed `seo` block.
 * - seo.metaTitle (if set) is used as the absolute title (admin has full control)
 * - otherwise fallbackTitle is passed through the site title template
 */
export async function buildMetadata({
  seo = {},
  fallbackTitle,
  fallbackDescription,
  path = "/",
  image,
  type = "website",
  extra = {},
}) {
  const site = await getSettings("seo");
  const general = await getSettings("general");
  const siteUrl = await getSiteUrl();

  const description = truncate(
    stripHtml(seo.metaDescription || fallbackDescription || site.defaultDescription || ""),
    300
  );
  const canonical = seo.canonical ? absUrl(siteUrl, seo.canonical) : absUrl(siteUrl, path);
  const ogImage = seo.ogImage || image || site.ogImage;
  const titleStr = seo.metaTitle || fallbackTitle || site.defaultTitle;
  // Admin meta title is used as-is; a fallback title goes through the title template;
  // with neither (homepage) the global default title from Admin → SEO is used.
  const title = seo.metaTitle
    ? { absolute: seo.metaTitle }
    : fallbackTitle || { absolute: site.defaultTitle || general.siteName };
  const noindex = seo.noindex || site.allowIndexing === false;

  return {
    title,
    description,
    keywords: seo.keywords || undefined,
    alternates: { canonical },
    robots: noindex
      ? { index: false, follow: !seo.noindex }
      : { index: true, follow: true, "max-image-preview": "large" },
    openGraph: {
      type,
      url: canonical,
      siteName: general.siteName,
      title: titleStr,
      description,
      locale: "en_IN",
      images: ogImage ? [{ url: absUrl(siteUrl, ogImage), alt: titleStr }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      site: site.twitterHandle || undefined,
      title: titleStr,
      description,
      images: ogImage ? [absUrl(siteUrl, ogImage)] : undefined,
    },
    ...extra,
  };
}

/** Metadata for a system page (home, shop, blog …) using its admin-managed SEO. */
export async function systemPageMetadata(slug, path) {
  const page = await getPage(slug);
  const def = DEFAULT_PAGE_SEO[slug] || {};
  const seo = page?.seo || {};
  return buildMetadata({
    seo: { ...seo, noindex: seo.noindex || def.noindex },
    // Homepage: no fallback title -> uses Admin → SEO → Global "default title" & description.
    fallbackTitle: slug === "home" ? undefined : def.title || page?.title,
    fallbackDescription: def.description,
    path,
  });
}

export function jsonLd(data) {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}
