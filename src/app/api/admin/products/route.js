import { Product } from "@/lib/models";
import { collectionHandlers, uniqueSlug } from "@/lib/api";
import { prepareProduct } from "./prepare";

export const { GET, POST } = collectionHandlers(Product, {
  tags: ["products", "categories"],
  searchFields: ["name", "sku", "slug", "tags"],
  populate: { path: "category", select: "name slug" },
  defaultSort: { createdAt: -1 },
  filters: (sp) => {
    const f = {};
    if (sp.get("category")) f.$or = [{ category: sp.get("category") }, { categories: sp.get("category") }];
    if (sp.get("status")) f.status = sp.get("status");
    if (sp.get("flag") === "trending") f.isTrending = true;
    if (sp.get("flag") === "featured") f.isFeatured = true;
    if (sp.get("flag") === "new") f.isNewArrival = true;
    if (sp.get("stock") === "out") f.$and = [{ trackStock: true }, { stock: { $lte: 0 } }];
    return f;
  },
  prepare: async (body) => {
    const b = prepareProduct(body);
    b.slug = await uniqueSlug(Product, b.slug || b.name);
    return b;
  },
});
