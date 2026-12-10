import { Product, Review } from "@/lib/models";
import { itemHandlers, uniqueSlug } from "@/lib/api";
import { prepareProduct } from "../prepare";

export const { GET, PUT, DELETE } = itemHandlers(Product, {
  tags: ["products", "categories"],
  populate: { path: "category", select: "name slug" },
  extraTags: (p) => (p ? [`product:${p.slug}`] : []),
  prepare: async (body, prev) => {
    const b = prepareProduct(body);
    if (b.slug !== undefined || b.name !== undefined) {
      b.slug = await uniqueSlug(Product, b.slug || b.name || prev.slug, prev._id);
    }
    return b;
  },
  onDelete: async (p) => {
    await Review.deleteMany({ product: p._id });
  },
});
