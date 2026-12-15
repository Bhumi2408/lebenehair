import { dbConnect, toPlain } from "@/lib/db";
import { Blog, Category, Enquiry, Order, Product, Review, User } from "@/lib/models";
import { requireAdmin } from "@/lib/auth";
import { handleError, json } from "@/lib/api";
import { placedOrders } from "@/lib/utils";

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;
  try {
    await dbConnect();
    const since = new Date();
    since.setHours(0, 0, 0, 0);
    since.setDate(since.getDate() - 29);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const valid = { status: { $nin: ["cancelled", "returned"] }, $or: [{ paymentStatus: "paid" }, { paymentMethod: "cod" }] };

    const [
      revenueAgg,
      todayAgg,
      orders,
      pendingOrders,
      products,
      outOfStock,
      customers,
      pendingReviews,
      newEnquiries,
      blogs,
      categories,
      daily,
      recent,
      top,
      statusAgg,
    ] = await Promise.all([
      Order.aggregate([{ $match: valid }, { $group: { _id: null, sum: { $sum: "$total" }, n: { $sum: 1 } } }]),
      Order.aggregate([{ $match: { ...valid, createdAt: { $gte: today } } }, { $group: { _id: null, sum: { $sum: "$total" }, n: { $sum: 1 } } }]),
      Order.countDocuments(placedOrders()),
      Order.countDocuments(placedOrders({ status: { $in: ["pending", "confirmed", "processing"] } })),
      Product.countDocuments(),
      Product.countDocuments({ trackStock: true, stock: { $lte: 0 } }),
      User.countDocuments({ role: "customer" }),
      Review.countDocuments({ status: "pending" }),
      Enquiry.countDocuments({ status: "new" }),
      Blog.countDocuments(),
      Category.countDocuments(),
      Order.aggregate([
        { $match: { ...valid, createdAt: { $gte: since } } },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: "+05:30" } },
            revenue: { $sum: "$total" },
            orders: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Order.find(placedOrders()).sort({ createdAt: -1 }).limit(8).select("orderNumber customer total status paymentStatus paymentMethod createdAt").lean(),
      Product.find().sort({ salesCount: -1 }).limit(5).select("name slug images salesCount price salePrice").lean(),
      Order.aggregate([{ $match: placedOrders() }, { $group: { _id: "$status", n: { $sum: 1 } } }]),
    ]);

    // fill missing days
    const map = Object.fromEntries(daily.map((d) => [d._id, d]));
    const series = [];
    for (let i = 0; i < 30; i++) {
      const d = new Date(since);
      d.setDate(since.getDate() + i);
      const key = new Date(d.getTime() + 5.5 * 3600000).toISOString().slice(0, 10);
      series.push({ date: key, revenue: map[key]?.revenue || 0, orders: map[key]?.orders || 0 });
    }

    return json(
      toPlain({
        revenue: revenueAgg[0]?.sum || 0,
        paidOrders: revenueAgg[0]?.n || 0,
        todayRevenue: todayAgg[0]?.sum || 0,
        todayOrders: todayAgg[0]?.n || 0,
        orders,
        pendingOrders,
        products,
        outOfStock,
        customers,
        pendingReviews,
        newEnquiries,
        blogs,
        categories,
        series,
        recent,
        top,
        statuses: Object.fromEntries(statusAgg.map((s) => [s._id, s.n])),
      })
    );
  } catch (e) {
    return handleError(e);
  }
}
