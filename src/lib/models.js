import mongoose from "mongoose";

const { Schema } = mongoose;

const seoSchema = new Schema(
  {
    metaTitle: String,
    metaDescription: String,
    keywords: String,
    canonical: String,
    ogImage: String,
    noindex: { type: Boolean, default: false },
    schema: String, // optional custom JSON-LD
  },
  { _id: false }
);

function model(name, schema) {
  return mongoose.models[name] || mongoose.model(name, schema);
}

/* ---------------- Users ---------------- */
const addressSchema = new Schema(
  {
    name: String,
    phone: String,
    line1: String,
    line2: String,
    city: String,
    state: String,
    pincode: String,
    country: { type: String, default: "India" },
  },
  { _id: false }
);

export const User = model(
  "User",
  new Schema(
    {
      name: { type: String, required: true, trim: true },
      email: { type: String, required: true, unique: true, lowercase: true, trim: true },
      phone: String,
      password: { type: String, required: true, select: false },
      role: { type: String, enum: ["customer", "admin", "manager"], default: "customer" },
      addresses: [addressSchema],
      isBlocked: { type: Boolean, default: false },
      lastLoginAt: Date,
      googleId: { type: String, index: true, sparse: true },
      // Forgot password: only a SHA-256 hash of the emailed token is stored.
      resetTokenHash: { type: String, select: false },
      resetTokenExpires: { type: Date, select: false },
      passwordChangedAt: Date,
    },
    { timestamps: true }
  )
);

/* ---------------- Catalog ---------------- */
export const Category = model(
  "Category",
  new Schema(
    {
      name: { type: String, required: true, trim: true },
      slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
      description: String,
      image: String,
      imageAlt: String,
      banner: String,
      bannerAlt: String,
      parent: { type: Schema.Types.ObjectId, ref: "Category", default: null },
      sortOrder: { type: Number, default: 0 },
      isActive: { type: Boolean, default: true },
      showInMenu: { type: Boolean, default: true },
      showOnHome: { type: Boolean, default: true },
      seo: { type: seoSchema, default: {} },
    },
    { timestamps: true }
  )
);

const variantSchema = new Schema({
  label: { type: String, required: true },
  sku: String,
  price: Number,
  salePrice: Number,
  stock: { type: Number, default: 0 },
  image: String,
});

const productSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    sku: String,
    shortDescription: String,
    description: String,
    price: { type: Number, required: true, min: 0 },
    salePrice: { type: Number, min: 0 },
    images: [{ url: String, alt: String, _id: false }],
    category: { type: Schema.Types.ObjectId, ref: "Category" },
    categories: [{ type: Schema.Types.ObjectId, ref: "Category" }],
    tags: [String],
    stock: { type: Number, default: 100 },
    trackStock: { type: Boolean, default: false },
    optionName: String, // e.g. "Color" / "Size"
    variants: [variantSchema],
    specs: [{ name: String, value: String, _id: false }],
    faqs: [{ q: String, a: String, _id: false }],
    isTrending: { type: Boolean, default: false },
    isFeatured: { type: Boolean, default: false },
    isNewArrival: { type: Boolean, default: false },
    status: { type: String, enum: ["published", "draft"], default: "published" },
    sortOrder: { type: Number, default: 0 },
    ratingAvg: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
    salesCount: { type: Number, default: 0 },
    seo: { type: seoSchema, default: {} },
  },
  { timestamps: true }
);
productSchema.index({ name: "text", tags: "text", shortDescription: "text" });
export const Product = model("Product", productSchema);

export const Review = model(
  "Review",
  new Schema(
    {
      product: { type: Schema.Types.ObjectId, ref: "Product", required: true, index: true },
      user: { type: Schema.Types.ObjectId, ref: "User" },
      name: { type: String, required: true },
      email: String,
      rating: { type: Number, min: 1, max: 5, required: true },
      comment: String,
      status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
    },
    { timestamps: true }
  )
);

/* ---------------- Orders ---------------- */
const orderItemSchema = new Schema(
  {
    product: { type: Schema.Types.ObjectId, ref: "Product" },
    name: String,
    slug: String,
    image: String,
    variant: String,
    sku: String,
    price: Number,
    qty: Number,
    total: Number,
  },
  { _id: false }
);

const cancellationSchema = new Schema(
  {
    by: { type: String, enum: ["customer", "admin"] },
    reason: String,
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const returnRequestSchema = new Schema(
  {
    kind: { type: String, enum: ["return", "refund"], required: true },
    reason: String,
    details: String,
    media: [{ url: String, mediaType: { type: String, enum: ["image", "video"] }, name: String, _id: false }],
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
    requestedAt: { type: Date, default: Date.now },
    resolvedAt: Date,
    adminNote: String,
    refundAmount: Number,
    mediaDeletedAt: Date, // photos / videos are removed 2 days after the decision
  },
  { _id: false }
);

export const Order = model(
  "Order",
  new Schema(
    {
      orderNumber: { type: String, unique: true, index: true },
      accessToken: { type: String, index: true },
      user: { type: Schema.Types.ObjectId, ref: "User" },
      customer: { name: String, email: String, phone: String },
      shippingAddress: addressSchema,
      items: [orderItemSchema],
      subtotal: Number,
      discount: { type: Number, default: 0 },
      couponCode: String,
      shipping: { type: Number, default: 0 },
      codCharge: { type: Number, default: 0 },
      tax: { type: Number, default: 0 },
      total: Number,
      paymentMethod: { type: String, enum: ["razorpay", "cod"], default: "razorpay" },
      paymentStatus: {
        type: String,
        enum: ["pending", "paid", "failed", "refunded"],
        default: "pending",
      },
      razorpay: { orderId: String, paymentId: String, signature: String },
      status: {
        type: String,
        enum: ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled", "returned"],
        default: "pending",
      },
      courier: String,
      trackingNumber: String,
      trackingUrl: String,
      notes: String,
      adminNotes: String,
      history: [{ status: String, note: String, at: { type: Date, default: Date.now }, _id: false }],
      stockAdjusted: { type: Boolean, default: false },
      deliveredAt: Date,
      cancellation: { type: cancellationSchema, default: undefined },
      // Customer return / refund request – nothing happens until an admin approves it.
      returnRequest: { type: returnRequestSchema, default: undefined },
    },
    { timestamps: true }
  )
);

export const Counter = model(
  "Counter",
  new Schema({ _id: String, seq: { type: Number, default: 0 } })
);

export const Coupon = model(
  "Coupon",
  new Schema(
    {
      code: { type: String, required: true, unique: true, uppercase: true, trim: true },
      description: String,
      type: { type: String, enum: ["percent", "flat"], default: "percent" },
      value: { type: Number, required: true },
      minOrder: { type: Number, default: 0 },
      maxDiscount: Number,
      startsAt: Date,
      expiresAt: Date,
      usageLimit: Number,
      usedCount: { type: Number, default: 0 },
      isActive: { type: Boolean, default: true },
      // Only for customers who have never ordered before (matched by account, email or phone).
      firstOrderOnly: { type: Boolean, default: false },
      // Each customer can use the code once.
      oncePerCustomer: { type: Boolean, default: false },
    },
    { timestamps: true }
  )
);

/* ---------------- Content ---------------- */
export const Blog = model(
  "Blog",
  new Schema(
    {
      title: { type: String, required: true, trim: true },
      slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
      excerpt: String,
      content: String,
      coverImage: String,
      coverImageAlt: String,
      category: String,
      tags: [String],
      author: { type: String, default: "LeBene Team" },
      status: { type: String, enum: ["published", "draft"], default: "published" },
      publishedAt: { type: Date, default: Date.now },
      views: { type: Number, default: 0 },
      seo: { type: seoSchema, default: {} },
    },
    { timestamps: true }
  )
);

export const Page = model(
  "Page",
  new Schema(
    {
      slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
      title: { type: String, required: true },
      type: { type: String, enum: ["system", "custom"], default: "custom" },
      content: String,
      status: { type: String, enum: ["published", "draft"], default: "published" },
      seo: { type: seoSchema, default: {} },
    },
    { timestamps: true }
  )
);

export const Setting = model(
  "Setting",
  new Schema(
    {
      key: { type: String, required: true, unique: true },
      value: { type: Schema.Types.Mixed, default: {} },
    },
    { timestamps: true, minimize: false }
  )
);

export const Enquiry = model(
  "Enquiry",
  new Schema(
    {
      name: String,
      email: String,
      phone: String,
      subject: String,
      message: String,
      source: String,
      status: { type: String, enum: ["new", "read", "replied"], default: "new" },
    },
    { timestamps: true }
  )
);

export const Subscriber = model(
  "Subscriber",
  new Schema({ email: { type: String, unique: true, lowercase: true } }, { timestamps: true })
);

export const Redirect = model(
  "Redirect",
  new Schema(
    {
      from: { type: String, required: true, unique: true, trim: true },
      to: { type: String, required: true, trim: true },
      type: { type: Number, enum: [301, 302], default: 301 },
      isActive: { type: Boolean, default: true },
    },
    { timestamps: true }
  )
);

export const Media = model(
  "Media",
  new Schema(
    {
      url: { type: String, required: true },
      name: String,
      size: Number,
      type: String,
      alt: String,
    },
    { timestamps: true }
  )
);
