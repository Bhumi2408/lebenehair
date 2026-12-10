import { dbConnect, toPlain } from "@/lib/db";
import { Page } from "@/lib/models";
import { requireAdmin } from "@/lib/auth";
import { bad, handleError, invalidate, json, uniqueSlug } from "@/lib/api";
import { DEFAULT_CUSTOM_PAGES, DEFAULT_PAGE_SEO, SYSTEM_PAGES, cleanPageSeo } from "@/lib/defaults";
import { sanitizeHtml } from "@/lib/utils";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;
  try {
    await dbConnect();
    const docs = toPlain(await Page.find().lean());
    const bySlug = Object.fromEntries(docs.map((d) => [d.slug, d]));
    const system = SYSTEM_PAGES.map((p) => ({
      slug: p.slug,
      title: p.title,
      path: p.path,
      type: "system",
      status: "published",
      seo: cleanPageSeo(bySlug[p.slug]?.seo),
      defaultSeo: DEFAULT_PAGE_SEO[p.slug] || {},
      updatedAt: bySlug[p.slug]?.updatedAt,
    }));
    const customSlugs = new Set([
      ...DEFAULT_CUSTOM_PAGES.map((p) => p.slug),
      ...docs.filter((d) => d.type === "custom").map((d) => d.slug),
    ]);
    const custom = [...customSlugs].map((slug) => {
      const def = DEFAULT_CUSTOM_PAGES.find((p) => p.slug === slug) || {};
      const doc = bySlug[slug] || {};
      return {
        slug,
        title: doc.title || def.title,
        path: `/${slug}`,
        type: "custom",
        status: doc.status || "published",
        seo: cleanPageSeo(doc.seo),
        updatedAt: doc.updatedAt,
      };
    });
    return json({ items: [...system, ...custom] });
  } catch (e) {
    return handleError(e);
  }
}

export async function POST(request) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;
  try {
    await dbConnect();
    const b = await request.json();
    if (!b.title) return bad("Title is required");
    const slug = await uniqueSlug(Page, b.slug || b.title);
    if (SYSTEM_PAGES.some((p) => p.slug === slug)) return bad("This URL is reserved. Choose another slug.");
    const page = await Page.create({ ...b, slug, type: "custom", content: sanitizeHtml(b.content || "") });
    invalidate("pages");
    return json({ item: toPlain(page) }, 201);
  } catch (e) {
    return handleError(e);
  }
}
