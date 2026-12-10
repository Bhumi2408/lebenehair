import { dbConnect, toPlain } from "@/lib/db";
import { Page } from "@/lib/models";
import { requireAdmin } from "@/lib/auth";
import { bad, handleError, invalidate, json } from "@/lib/api";
import { ABOUT_DEFAULT_CONTENT, DEFAULT_CUSTOM_PAGES, DEFAULT_PAGE_SEO, SYSTEM_PAGES, cleanPageSeo } from "@/lib/defaults";
import { sanitizeHtml } from "@/lib/utils";

// [id] is the page slug.
function base(slug) {
  const sys = SYSTEM_PAGES.find((p) => p.slug === slug);
  if (sys)
    return {
      slug,
      title: sys.title,
      path: sys.path,
      type: "system",
      status: "published",
      content: slug === "about-us" ? ABOUT_DEFAULT_CONTENT : "",
      seo: {},
    };
  const def = DEFAULT_CUSTOM_PAGES.find((p) => p.slug === slug);
  if (def) return { ...def, path: `/${slug}`, type: "custom", status: "published", seo: {} };
  return null;
}

export async function GET(_req, { params }) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;
  try {
    const { id: slug } = await params;
    await dbConnect();
    const doc = toPlain(await Page.findOne({ slug }).lean());
    const b = base(slug);
    if (!doc && !b) return bad("Page not found", 404);
    return json({
      item: {
        ...(b || {}),
        ...(doc || {}),
        path: b?.path || `/${slug}`,
        seo: cleanPageSeo(doc?.seo),
        defaultSeo: DEFAULT_PAGE_SEO[slug] || {},
      },
    });
  } catch (e) {
    return handleError(e);
  }
}

export async function PUT(request, { params }) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;
  try {
    const { id: slug } = await params;
    const body = await request.json();
    await dbConnect();
    const b = base(slug);
    const existing = await Page.findOne({ slug }).lean();
    if (!b && !existing) return bad("Page not found", 404);
    const update = {
      title: body.title || existing?.title || b?.title,
      type: b?.type || existing?.type || "custom",
      seo: cleanPageSeo(body.seo),
    };
    if (body.content !== undefined) update.content = sanitizeHtml(body.content);
    if (body.status && update.type === "custom") update.status = body.status;
    const item = await Page.findOneAndUpdate({ slug }, { $set: update, $setOnInsert: { slug } }, { returnDocument: "after", upsert: true }).lean();
    invalidate("pages", `page:${slug}`);
    return json({ item: toPlain(item) });
  } catch (e) {
    return handleError(e);
  }
}

export async function DELETE(_req, { params }) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;
  try {
    const { id: slug } = await params;
    if (SYSTEM_PAGES.some((p) => p.slug === slug)) return bad("System pages cannot be deleted");
    await dbConnect();
    if (DEFAULT_CUSTOM_PAGES.some((p) => p.slug === slug)) {
      // Built-in policy pages are hidden instead of deleted.
      await Page.findOneAndUpdate(
        { slug },
        { $set: { status: "draft", type: "custom" }, $setOnInsert: { slug, title: base(slug).title } },
        { upsert: true }
      );
    } else {
      await Page.deleteOne({ slug });
    }
    invalidate("pages", `page:${slug}`);
    return json({ ok: true });
  } catch (e) {
    return handleError(e);
  }
}
