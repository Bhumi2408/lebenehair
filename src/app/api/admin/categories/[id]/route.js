import { Category, Product } from "@/lib/models";
import { itemHandlers, uniqueSlug } from "@/lib/api";

export const { GET, PUT, DELETE } = itemHandlers(Category, {
  tags: ["categories", "products"],
  prepare: async (b, prev) => {
    const out = { ...b };
    if (out.parent === "" || String(out.parent) === String(prev._id)) out.parent = null;
    if (out.slug !== undefined || out.name !== undefined)
      out.slug = await uniqueSlug(Category, out.slug || out.name || prev.slug, prev._id);
    return out;
  },
  onDelete: async (c) => {
    await Product.updateMany({ category: c._id }, { $set: { category: null } });
    await Product.updateMany({ categories: c._id }, { $pull: { categories: c._id } });
    await Category.updateMany({ parent: c._id }, { $set: { parent: null } });
  },
});
