import { Category } from "@/lib/models";
import { collectionHandlers, uniqueSlug } from "@/lib/api";

export const { GET, POST } = collectionHandlers(Category, {
  tags: ["categories", "products"],
  searchFields: ["name", "slug"],
  defaultSort: { sortOrder: 1, name: 1 },
  populate: { path: "parent", select: "name" },
  prepare: async (b) => ({
    ...b,
    parent: b.parent || null,
    slug: await uniqueSlug(Category, b.slug || b.name),
  }),
});
