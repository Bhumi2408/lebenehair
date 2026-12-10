import { Blog } from "@/lib/models";
import { collectionHandlers, uniqueSlug } from "@/lib/api";
import { sanitizeHtml } from "@/lib/utils";

export const { GET, POST } = collectionHandlers(Blog, {
  tags: ["blogs"],
  searchFields: ["title", "slug", "category", "tags"],
  defaultSort: { publishedAt: -1 },
  filters: (sp) => (sp.get("status") ? { status: sp.get("status") } : {}),
  prepare: async (b) => ({
    ...b,
    content: sanitizeHtml(b.content || ""),
    tags: typeof b.tags === "string" ? b.tags.split(",").map((t) => t.trim()).filter(Boolean) : b.tags,
    slug: await uniqueSlug(Blog, b.slug || b.title),
  }),
});
