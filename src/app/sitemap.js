import { getCustomPageSlugs, getSitemapData } from "@/lib/data";
import { absUrl, getSiteUrl } from "@/lib/seo";

export default async function sitemap() {
  const [siteUrl, data, customSlugs] = await Promise.all([getSiteUrl(), getSitemapData(), getCustomPageSlugs()]);
  const noindexPages = new Set(); // system pages with noindex are excluded below
  const staticRoutes = [
    { path: "/", priority: 1, changeFrequency: "daily" },
    { path: "/shop", priority: 0.9, changeFrequency: "daily" },
    { path: "/blog", priority: 0.7, changeFrequency: "weekly" },
    { path: "/about-us", priority: 0.6, changeFrequency: "monthly" },
    { path: "/contact-us", priority: 0.6, changeFrequency: "monthly" },
    { path: "/track-order", priority: 0.3, changeFrequency: "yearly" },
  ].filter((r) => !noindexPages.has(r.path));

  const pageDocs = Object.fromEntries((data.pages || []).map((p) => [p.slug, p]));

  return [
    ...staticRoutes.map((r) => ({ url: absUrl(siteUrl, r.path), changeFrequency: r.changeFrequency, priority: r.priority })),
    ...data.categories.map((c) => ({
      url: absUrl(siteUrl, `/product-category/${c.slug}`),
      lastModified: c.updatedAt,
      changeFrequency: "weekly",
      priority: 0.8,
    })),
    ...data.products.map((p) => ({
      url: absUrl(siteUrl, `/product/${p.slug}`),
      lastModified: p.updatedAt,
      changeFrequency: "weekly",
      priority: 0.8,
      images: (p.images || []).slice(0, 3).map((i) => absUrl(siteUrl, i.url)),
    })),
    ...data.blogs.map((b) => ({
      url: absUrl(siteUrl, `/blog/${b.slug}`),
      lastModified: b.updatedAt,
      changeFrequency: "monthly",
      priority: 0.6,
      images: b.coverImage ? [absUrl(siteUrl, b.coverImage)] : undefined,
    })),
    ...customSlugs
      .filter((s) => !pageDocs[s]?.seo?.noindex)
      .map((s) => ({
        url: absUrl(siteUrl, `/${s}`),
        lastModified: pageDocs[s]?.updatedAt,
        changeFrequency: "yearly",
        priority: 0.3,
      })),
  ];
}
