import { dbConnect } from "@/lib/db";
import { Product, Review } from "@/lib/models";
import { getSession } from "@/lib/auth";
import { bad, handleError, isId, json } from "@/lib/api";

export async function POST(request) {
  try {
    const { productId, name, email, rating, comment } = await request.json();
    if (!isId(productId)) return bad("Invalid product");
    const r = Number(rating);
    if (!name || !r || r < 1 || r > 5) return bad("Please add your name and a rating");
    if (comment && comment.length > 2000) return bad("Review is too long");
    await dbConnect();
    if (!(await Product.exists({ _id: productId }))) return bad("Product not found", 404);
    const session = await getSession();
    await Review.create({
      product: productId,
      user: session?.sub,
      name: String(name).slice(0, 80),
      email,
      rating: r,
      comment,
      status: "pending",
    });
    return json({ ok: true, message: "Thank you! Your review will appear after approval." }, 201);
  } catch (e) {
    return handleError(e);
  }
}
