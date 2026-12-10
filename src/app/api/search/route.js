import { getProducts } from "@/lib/data";

export async function GET(request) {
  const q = new URL(request.url).searchParams.get("q")?.trim();
  if (!q || q.length < 2) return Response.json({ items: [] });
  try {
    const res = await getProducts({ q: q.slice(0, 60), limit: 8 });
    return Response.json({
      items: res.items.map((p) => ({
        name: p.name,
        slug: p.slug,
        image: p.images?.[0]?.url,
        price: p.price,
        salePrice: p.salePrice,
        variants: p.variants,
      })),
      total: res.total,
    });
  } catch {
    return Response.json({ items: [] });
  }
}
