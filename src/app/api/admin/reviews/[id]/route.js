import mongoose from "mongoose";
import { Product, Review } from "@/lib/models";
import { invalidate, itemHandlers } from "@/lib/api";

async function recompute(productId) {
  if (!productId) return;
  const [agg] = await Review.aggregate([
    { $match: { product: new mongoose.Types.ObjectId(String(productId)), status: "approved" } },
    { $group: { _id: null, avg: { $avg: "$rating" }, n: { $sum: 1 } } },
  ]);
  const p = await Product.findByIdAndUpdate(
    productId,
    { ratingAvg: agg ? Math.round(agg.avg * 10) / 10 : 0, ratingCount: agg?.n || 0 },
    { returnDocument: "after" }
  ).lean();
  invalidate("products", "reviews", `reviews:${productId}`, p ? `product:${p.slug}` : null);
}

const base = itemHandlers(Review, { tags: ["reviews"] });

export const GET = base.GET;

export async function PUT(req, ctx) {
  const res = await base.PUT(req, ctx);
  if (res.ok) {
    const { item } = await res.clone().json();
    await recompute(item.product);
  }
  return res;
}

export async function DELETE(req, ctx) {
  const { id } = await ctx.params;
  const r = mongoose.Types.ObjectId.isValid(id) ? await Review.findById(id).lean() : null;
  const res = await base.DELETE(req, ctx);
  if (res.ok && r) await recompute(r.product);
  return res;
}
