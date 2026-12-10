import { Blog } from "@/lib/models";
import { itemHandlers, uniqueSlug } from "@/lib/api";
import { sanitizeHtml } from "@/lib/utils";

export const { GET, PUT, DELETE } = itemHandlers(Blog, {
  tags: ["blogs"],
  extraTags: (b) => (b ? [`blog:${b.slug}`] : []),
  prepare: async (b, prev) => {
    const out = { ...b };
    if (out.content !== undefined) out.content = sanitizeHtml(out.content);
    if (typeof out.tags === "string") out.tags = out.tags.split(",").map((t) => t.trim()).filter(Boolean);
    if (out.slug !== undefined || out.title !== undefined)
      out.slug = await uniqueSlug(Blog, out.slug || out.title || prev.slug, prev._id);
    return out;
  },
});
