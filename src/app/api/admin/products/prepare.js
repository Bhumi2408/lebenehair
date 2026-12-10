import { slugify } from "@/lib/utils";

export function prepareProduct(body) {
  const b = { ...body };
  if (b.slug !== undefined) b.slug = slugify(b.slug);
  if (typeof b.tags === "string") b.tags = b.tags.split(",").map((t) => t.trim()).filter(Boolean);
  if (b.category === "") b.category = null;
  if (Array.isArray(b.categories)) {
    b.categories = [...new Set(b.categories.filter(Boolean).map(String))];
    if (b.category && !b.categories.includes(String(b.category))) b.categories.unshift(String(b.category));
  }
  for (const k of ["price", "salePrice", "stock", "sortOrder"]) {
    if (b[k] === "" || b[k] === null) b[k] = k === "price" ? 0 : undefined;
    else if (b[k] !== undefined) b[k] = Number(b[k]);
  }
  if (Array.isArray(b.variants)) {
    b.variants = b.variants
      .filter((v) => v && String(v.label || "").trim())
      .map((v) => ({
        ...v,
        label: String(v.label).trim(),
        price: v.price === "" || v.price == null ? undefined : Number(v.price),
        salePrice: v.salePrice === "" || v.salePrice == null ? undefined : Number(v.salePrice),
        stock: Number(v.stock || 0),
      }));
  }
  if (Array.isArray(b.images)) b.images = b.images.filter((i) => i?.url);
  if (Array.isArray(b.specs)) b.specs = b.specs.filter((s) => s?.name);
  if (Array.isArray(b.faqs)) b.faqs = b.faqs.filter((s) => s?.q);
  return b;
}
