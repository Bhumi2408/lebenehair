import mongoose from "mongoose";
import { Product, Review } from "@/lib/models";
import { collectionHandlers, invalidate } from "@/lib/api";

const base = collectionHandlers(Review, {
  searchFields: ["name", "email", "comment"],
  populate: { path: "product", select: "name slug images" },
  filters: (sp) => (sp.get("status") ? { status: sp.get("status") } : {}),
  prepare: async (b) => ({ ...b, status: b.status || "approved", rating: Number(b.rating) }),
});

export const GET = base.GET;

// Admin can add reviews manually (e.g. offline / WhatsApp reviews).
export async function POST(req) {
  const res = await base.POST(req);
  if (res.ok) {
    const { item } = await res.clone().json();
    const [agg] = await Review.aggregate([
      { $match: { product: new mongoose.Types.ObjectId(String(item.product)), status: "approved" } },
      { $group: { _id: null, avg: { $avg: "$rating" }, n: { $sum: 1 } } },
    ]);
    const p = await Product.findByIdAndUpdate(
      item.product,
      { ratingAvg: agg ? Math.round(agg.avg * 10) / 10 : 0, ratingCount: agg?.n || 0 },
      { returnDocument: "after" }
    ).lean();
    invalidate("products", "reviews", p ? `product:${p.slug}` : null);
  }
  return res;
}
