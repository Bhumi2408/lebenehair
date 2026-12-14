import "server-only";
import mongoose from "mongoose";
import { cacheLife, cacheTag } from "next/cache";
import { dbConnect, toPlain } from "./db";
import { Blog, Category, Page, Product, Review, Setting } from "./models";
import {
  DEFAULT_SETTINGS,
  cleanPageSeo,
  DEFAULT_CUSTOM_PAGES,
  SYSTEM_PAGES,
} from "./defaults";
import { deepMerge } from "./utils";

const hasDb = () => Boolean(process.env.MONGODB_URI);

/* ------------------------------------------------------------------ */
/* Settings                                                            */
/* ------------------------------------------------------------------ */

export async function getSettings(key) {
  "use cache";
  cacheLife("site");
  cacheTag("settings", `settings:${key}`);
  const base = DEFAULT_SETTINGS[key] || {};
  if (!hasDb()) return base;
  await dbConnect();
  const doc = await Setting.findOne({ key }).lean();
  const merged = deepMerge(base, doc?.value || {});
  if (key === "payment") {
    // Never expose secrets to rendering code.
    delete merged.razorpayKeySecret;
    delete merged.razorpayWebhookSecret;
    merged.razorpayKeyId = merged.razorpayKeyId || process.env.RAZORPAY_KEY_ID || "";
  }
  return toPlain(merged);
}

export async function getSiteSettings() {
  const [general, seo, shipping, payment] = await Promise.all([
    getSettings("general"),
    getSettings("seo"),
    getSettings("shipping"),
    getSettings("payment"),
  ]);
  return { general, seo, shipping, payment };
}

/* ------------------------------------------------------------------ */
/* Categories                                                          */
/* ------------------------------------------------------------------ */

export async function getCategories() {
  "use cache";
  cacheLife("site");
  cacheTag("categories");
  if (!hasDb()) return [];
  await dbConnect();
  const cats = await Category.find({ isActive: true }).sort({ sortOrder: 1, name: 1 }).lean();
  const counts = await Product.aggregate([
    { $match: { status: "published" } },
    { $project: { cats: { $setUnion: [["$category"], { $ifNull: ["$categories", []] }] } } },
    { $unwind: "$cats" },
    { $group: { _id: "$cats", n: { $sum: 1 } } },
  ]);
  const map = Object.fromEntries(counts.map((c) => [String(c._id), c.n]));
  return toPlain(cats.map((c) => ({ ...c, count: map[String(c._id)] || 0 })));
}

export async function getCategoryBySlug(slug) {
  "use cache";
  cacheLife("site");
  cacheTag("categories");
  if (!hasDb()) return null;
  await dbConnect();
  const cat = await Category.findOne({ slug, isActive: true }).lean();
  return toPlain(cat);
}

/* ------------------------------------------------------------------ */
/* Products                                                            */
/* ------------------------------------------------------------------ */

const CARD_PROJECTION = {
  name: 1,
  slug: 1,
  price: 1,
  salePrice: 1,
  images: { $slice: ["$images", 2] },
  variants: 1,
  optionName: 1,
  category: 1,
  ratingAvg: 1,
  ratingCount: 1,
  isTrending: 1,
  isFeatured: 1,
  isNewArrival: 1,
  stock: 1,
  trackStock: 1,
  shortDescription: 1,
  createdAt: 1,
};

const SORTS = {
  default: { sortOrder: 1, createdAt: -1 },
  popularity: { salesCount: -1, createdAt: -1 },
  rating: { ratingAvg: -1, ratingCount: -1 },
  latest: { createdAt: -1 },
  "price-asc": { effectivePrice: 1 },
  "price-desc": { effectivePrice: -1 },
};

/**
 * Flexible product listing.
 * opts: { category (slug), q, sort, page, limit, flag: 'trending'|'featured'|'new', min, max, exclude, ids }
 */
export async function getProducts(opts = {}) {
  "use cache";
  cacheLife("site");
  cacheTag("products");
  if (!hasDb()) return { items: [], total: 0, pages: 0, page: 1 };
  await dbConnect();

  const { category, q, sort = "default", flag, min, max, exclude, slugs } = opts;
  const limit = Math.min(Number(opts.limit) || 16, 100);
  const page = Math.max(Number(opts.page) || 1, 1);

  const match = { status: "published" };
  if (category) {
    const cat = await Category.findOne({ slug: category }).select("_id").lean();
    if (!cat) return { items: [], total: 0, pages: 0, page };
    const children = await Category.find({ parent: cat._id }).select("_id").lean();
    const ids = [cat._id, ...children.map((c) => c._id)];
    match.$or = [{ category: { $in: ids } }, { categories: { $in: ids } }];
  }
  if (flag === "trending") match.isTrending = true;
  if (flag === "featured") match.isFeatured = true;
  if (flag === "new") match.isNewArrival = true;
  if (exclude) match._id = { $ne: new mongoose.Types.ObjectId(String(exclude)) };
  if (slugs?.length) match.slug = { $in: slugs };
  if (q) {
    const rx = new RegExp(String(q).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    match.$and = [{ $or: [{ name: rx }, { tags: rx }, { sku: rx }, { shortDescription: rx }] }];
  }

  const priceMatch = {};
  if (min) priceMatch.$gte = Number(min);
  if (max) priceMatch.$lte = Number(max);

  const pipeline = [
    { $match: match },
    {
      $addFields: {
        effectivePrice: {
          $cond: [
            { $and: [{ $gt: ["$salePrice", 0] }, { $lt: ["$salePrice", "$price"] }] },
            "$salePrice",
            "$price",
          ],
        },
      },
    },
  ];
  if (Object.keys(priceMatch).length) pipeline.push({ $match: { effectivePrice: priceMatch } });

  const [res] = await Product.aggregate([
    ...pipeline,
    {
      $facet: {
        items: [
          { $sort: SORTS[sort] || SORTS.default },
          { $skip: (page - 1) * limit },
          { $limit: limit },
          { $project: { ...CARD_PROJECTION, effectivePrice: 1 } },
          {
            $lookup: {
              from: "categories",
              localField: "category",
              foreignField: "_id",
              as: "category",
              pipeline: [{ $project: { name: 1, slug: 1 } }],
            },
          },
          { $addFields: { category: { $first: "$category" } } },
        ],
        total: [{ $count: "n" }],
      },
    },
  ]);
  const total = res?.total?.[0]?.n || 0;
  return toPlain({ items: res?.items || [], total, pages: Math.ceil(total / limit), page });
}

export async function getProductBySlug(slug) {
  "use cache";
  cacheLife("site");
  cacheTag("products", `product:${slug}`);
  if (!hasDb()) return null;
  await dbConnect();
  const p = await Product.findOne({ slug, status: "published" })
    .populate("category", "name slug")
    .populate("categories", "name slug")
    .lean();
  return toPlain(p);
}

export async function getRelatedProducts(product, limit = 4) {
  "use cache";
  cacheLife("site");
  cacheTag("products");
  if (!hasDb() || !product) return [];
  const res = await getProducts({
    category: product.category?.slug,
    exclude: product._id,
    limit,
    sort: "popularity",
  });
  if (res.items.length >= limit) return res.items;
  const more = await getProducts({ exclude: product._id, limit: limit * 2, sort: "latest" });
  const seen = new Set(res.items.map((i) => i._id));
  return [...res.items, ...more.items.filter((i) => !seen.has(i._id))].slice(0, limit);
}

export async function getProductReviews(productId) {
  "use cache";
  cacheLife("site");
  cacheTag("reviews", `reviews:${productId}`);
  if (!hasDb()) return [];
  await dbConnect();
  const r = await Review.find({ product: productId, status: "approved" })
    .sort({ createdAt: -1 })
    .limit(50)
    .select("name rating comment createdAt")
    .lean();
  return toPlain(r);
}

/* ------------------------------------------------------------------ */
/* Blogs                                                               */
/* ------------------------------------------------------------------ */

export async function getBlogs({ page = 1, limit = 9, category, tag } = {}) {
  "use cache";
  cacheLife("site");
  cacheTag("blogs");
  if (!hasDb()) return { items: [], total: 0, pages: 0, page: 1 };
  await dbConnect();
  const match = { status: "published" };
  if (category) match.category = category;
  if (tag) match.tags = tag;
  const [items, total] = await Promise.all([
    Blog.find(match)
      .sort({ publishedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .select("title slug excerpt coverImage coverImageAlt category publishedAt author tags")
      .lean(),
    Blog.countDocuments(match),
  ]);
  return toPlain({ items, total, pages: Math.ceil(total / limit), page: Number(page) });
}

export async function getBlogBySlug(slug) {
  "use cache";
  cacheLife("site");
  cacheTag("blogs", `blog:${slug}`);
  if (!hasDb()) return null;
  await dbConnect();
  const b = await Blog.findOne({ slug, status: "published" }).lean();
  return toPlain(b);
}

export async function getBlogCategories() {
  "use cache";
  cacheLife("site");
  cacheTag("blogs");
  if (!hasDb()) return [];
  await dbConnect();
  const cats = await Blog.distinct("category", { status: "published", category: { $nin: [null, ""] } });
  return cats.sort();
}

/* ------------------------------------------------------------------ */
/* Pages                                                               */
/* ------------------------------------------------------------------ */

/** Returns { slug, title, content, seo, type } merged with defaults. */
export async function getPage(slug) {
  "use cache";
  cacheLife("site");
  cacheTag("pages", `page:${slug}`);
  const sys = SYSTEM_PAGES.find((p) => p.slug === slug);
  const def = DEFAULT_CUSTOM_PAGES.find((p) => p.slug === slug);
  let base = null;
  if (sys) base = { slug, title: sys.title, type: "system", content: "", seo: {} };
  else if (def) base = { ...def, type: "custom", status: "published", seo: {} };

  if (!hasDb()) return base;
  await dbConnect();
  const doc = await Page.findOne({ slug }).lean();
  if (!doc) return base;
  if (doc.status === "draft" && doc.type !== "system") return null;
  const merged = { ...(base || {}), ...toPlain(doc) };
  merged.seo = cleanPageSeo(doc.seo || {});
  return merged;
}

export async function getCustomPageSlugs() {
  "use cache";
  cacheLife("site");
  cacheTag("pages");
  const defaults = DEFAULT_CUSTOM_PAGES.map((p) => p.slug);
  if (!hasDb()) return defaults;
  await dbConnect();
  const docs = await Page.find({ type: "custom" }).select("slug status").lean();
  const drafts = new Set(docs.filter((d) => d.status === "draft").map((d) => d.slug));
  const all = new Set([...defaults, ...docs.map((d) => d.slug)]);
  return [...all].filter((s) => !drafts.has(s));
}

/* ------------------------------------------------------------------ */
/* Sitemap                                                             */
/* ------------------------------------------------------------------ */

export async function getSitemapData() {
  "use cache";
  cacheLife("hours");
  cacheTag("products", "categories", "blogs", "pages");
  if (!hasDb()) return { products: [], categories: [], blogs: [], pages: [] };
  await dbConnect();
  const [products, categories, blogs, pages] = await Promise.all([
    Product.find({ status: "published", "seo.noindex": { $ne: true } }).select("slug updatedAt images").lean(),
    Category.find({ isActive: true, "seo.noindex": { $ne: true } }).select("slug updatedAt").lean(),
    Blog.find({ status: "published", "seo.noindex": { $ne: true } }).select("slug updatedAt coverImage").lean(),
    Page.find({ status: "published", "seo.noindex": { $ne: true } }).select("slug type updatedAt").lean(),
  ]);
  return toPlain({ products, categories, blogs, pages });
}

