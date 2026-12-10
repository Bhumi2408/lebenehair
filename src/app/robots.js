import { getSettings } from "@/lib/data";
import { getSiteUrl } from "@/lib/seo";

export default async function robots() {
  const [seo, siteUrl] = await Promise.all([getSettings("seo"), getSiteUrl()]);
  if (seo.allowIndexing === false) {
    return { rules: [{ userAgent: "*", disallow: "/" }] };
  }
  const disallow = String(seo.robotsDisallow || "")
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
  return {
    rules: [{ userAgent: "*", allow: "/", disallow }],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
