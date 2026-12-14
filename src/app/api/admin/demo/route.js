import { dbConnect } from "@/lib/db";
import { Blog, Category, Coupon, Product } from "@/lib/models";
import { requireAdmin } from "@/lib/auth";
import { handleError, invalidate, json } from "@/lib/api";
import { slugify } from "@/lib/utils";

const CATEGORIES = [
  {
    name: "Hair Topper",
    slug: "hair-topper",
    image: "/ii.jpg",
    description: "Clip-in hair toppers for instant crown volume and natural-looking coverage.",
  },
  {
    name: "Hair Wigs",
    slug: "hair-wigs",
    image: "/dddddd.jpg",
    description: "Lightweight, realistic wigs for men and women in wearable colours.",
  },
  {
    name: "Clip Ins",
    slug: "clip-ins",
    image: "/c1-1.jpg",
    description: "Clip-in hair extensions and ponytails for instant length and volume.",
  },
  {
    name: "Hair Bangs & Buns",
    slug: "hair-bangs-buns",
    image: "/Artboard-1-17.jpg",
    description: "Messy buns, ruffle buns and bangs for quick party-ready styles.",
  },
  {
    name: "Hairs & Accessories",
    slug: "hairs-accessories",
    image: "/home2-1-before-1.jpg",
    description: "Professional extension tools: tapes, glue, rings, irons, brushes and more.",
  },
];

const IMG = {
  "hair-topper": ["/home2-1-before-1.jpg", "/after2.jpg"],
  "hair-wigs": ["/Frot-Image.png", "/dddddd.jpg"],
  "clip-ins": ["/c1-1.jpg", "/cb1.jpg"],
  "hair-bangs-buns": ["/Artboard-1-17.jpg", "/cb1.jpg"],
  "hairs-accessories": ["/home2-1-before-1.jpg", "/dddddd.jpg"],
};

// [name, category, price, salePrice?, flags, variants?]
const PRODUCTS = [
  ["4X4 Clip Hair Topper Brown", "hair-topper", 799, 659, "t"],
  ["4X4 Hair Topper Black", "hair-topper", 749, 639],
  ["3 Clip Hair Topper Black", "hair-topper", 699, 619],
  ["2 Clip Hair Topper Brown", "hair-topper", 699, 619],
  ["5 Clip Hair Topper (Black)", "hair-topper", 759, 659, "f"],
  ["5 Clip Hair Topper (Brown)", "hair-topper", 779, 679],
  ["Men Wig Natural Black", "hair-wigs", 899, 749, "tf"],
  ["Men Wig Natural Brown", "hair-wigs", 899, 749],
  ["Full Lace Wig (Natural Black)", "hair-wigs", 699, 544],
  ["Bob Short Wig", "hair-wigs", 999, 849, "n"],
  ["Dreadlock Brown", "hair-wigs", 1099, 959],
  ["Dreadlock Teal", "hair-wigs", 1149, 999, "n"],
  ["5 Clip-in Hair Extension Black (Wavy)", "clip-ins", 399, 329],
  ["5 Clip-in Hair Extension Brown (Wavy)", "clip-ins", 399, 299],
  ["5 Clip-in Hair Extensions Straight", "clip-ins", 399, 329],
  ["Single Clip-in Extension", "clip-ins", 279, 219, "t"],
  ["Single Clip-in Extension Black", "clip-ins", 279, 219, "f"],
  ["Single Clip-in Extension Brown", "clip-ins", 299, 239],
  ["Frill Highlighted", "clip-ins", 349, 289],
  ["Scale Ponytail", "clip-ins", 499, 399],
  ["Ribbon Ponytail", "clip-ins", 549, 449, "n"],
  ["Clutcher Ponytail Brown", "clip-ins", 699, 549, "t"],
  ["Clutcher Ponytail Black", "clip-ins", 649, 499],
  ["Ruffle Bun Black", "hair-bangs-buns", 299, 249],
  ["Ruffle Bun Brown", "hair-bangs-buns", 319, 269, "f"],
  ["Clutcher Bun Brown", "hair-bangs-buns", 329, 0, "", ["Small", 259], ["Large", 269]],
  ["Studed Punja Buns", "hair-bangs-buns", 299, 0, "tf", ["Black", 249], ["Brown", 269]],
  ["Hair Bangs Brown", "hair-bangs-buns", 329, 269],
  ["20 Yards Black Tape", "hairs-accessories", 449, 399],
  ["20 Yards Yellow Tape", "hairs-accessories", 449, 399],
  ["25 Yards Red Tape", "hairs-accessories", 449, 399, "f"],
  ["5 Meter Black Hair Patch Tape", "hairs-accessories", 349, 299, "f"],
  ["Extenda Bond 2-STRIP Pack", "hairs-accessories", 349, 299],
  ["50Gm Italian Fusion Keratin Glue", "hairs-accessories", 649, 566],
  ["Hair Extension Iron", "hairs-accessories", 1799, 1499],
  ["Nano Ring", "hairs-accessories", 1199, 1048],
  ["Loop Brush", "hairs-accessories", 899, 749],
  ["3 pcs Set Loop Hook", "hairs-accessories", 1599, 1399],
  ["Black Dummy", "hairs-accessories", 999, 799],
];

const BLOGS = [
  {
    title: "How to Choose the Right Hair Topper for Thinning Hair",
    category: "Guides",
    tags: ["hair topper", "thinning hair"],
    image: "/ii.jpg",
    excerpt:
      "Hair toppers are the easiest way to add instant volume at the crown. Here's how to pick the right base size, colour and clip type.",
    content:
      "<p>Hair toppers are one of the easiest ways to add instant volume and coverage at the crown — without glue, heat or a salon visit.</p><h2>1. Pick the right base size</h2><p>Measure the area you want to cover. A <strong>4x4 topper</strong> is ideal for a widening partition, while a 5-clip topper suits larger areas.</p><h2>2. Match the colour</h2><p>Compare the topper in natural daylight against the hair near your parting. When in doubt, choose the slightly darker shade — it blends more naturally.</p><h2>3. Clip placement</h2><p>Lightly back-comb where the clips sit for better grip and comfort through the day.</p><blockquote>Tip: Store your topper on a wig stand so it keeps its shape.</blockquote>",
  },
  {
    title: "5 Quick Party Hairstyles with a Messy Bun",
    category: "Styling",
    tags: ["hair bun", "party hairstyles"],
    image: "/Artboard-1-17.jpg",
    excerpt: "Get salon-worthy party hair in under 5 minutes with a ruffle or clutcher bun.",
    content:
      "<p>A good messy bun can take you from everyday to event-ready in minutes.</p><h2>The classic top bun</h2><p>Tie a high ponytail, wrap the bun's elastic around it and pull a few face-framing strands loose.</p><h2>The low elegant bun</h2><p>Perfect for weddings — pair a low ponytail with a <a href=\"/product-category/hair-bangs-buns\">ruffle bun</a> and add accessories.</p><h2>Half-up bun</h2><p>Section the top half of your hair and add a small bun for a playful, youthful look.</p>",
  },
  {
    title: "How to Care for Synthetic Hair Extensions",
    category: "Hair Care",
    tags: ["hair care", "extensions"],
    image: "/c1-1.jpg",
    excerpt: "Make your LeBene extensions last longer with these simple washing, drying and storage tips.",
    content:
      "<p>With the right care, synthetic hair extensions can look beautiful for months.</p><h2>Detangle gently</h2><p>Always start from the ends and work upwards using a wide-tooth comb.</p><h2>Wash occasionally</h2><p>Use a mild shampoo and cold or lukewarm water. Avoid rubbing — gently squeeze instead.</p><h2>Avoid excess heat</h2><p>Synthetic fibres can be damaged by high heat. Air dry whenever possible.</p><h2>Store properly</h2><p>Keep extensions in a dust-free bag or box to avoid tangles.</p>",
  },
];

export async function POST() {
  const auth = await requireAdmin({ adminOnly: true });
  if (auth.error) return auth.error;
  try {
    await dbConnect();
    const catIds = {};
    for (const [i, c] of CATEGORIES.entries()) {
      const doc = await Category.findOneAndUpdate(
        { slug: c.slug },
        { $setOnInsert: { ...c, sortOrder: i } },
        { upsert: true, returnDocument: "after" }
      );
      catIds[c.slug] = doc._id;
    }

    let created = 0;
    for (const [i, row] of PRODUCTS.entries()) {
      const [name, cat, price, salePrice, flags = "", ...variants] = row;
      const slug = slugify(name);
      if (await Product.exists({ slug })) continue;
      const imgs = IMG[cat];
      await Product.create({
        name,
        slug,
        sku: `LB-${String(i + 1).padStart(3, "0")}`,
        price,
        salePrice: salePrice || undefined,
        category: catIds[cat],
        categories: [catIds[cat]],
        images: imgs.map((url) => ({ url, alt: name })),
        shortDescription: `Premium quality ${name.toLowerCase()} by LeBene — realistic, lightweight and easy to use for an instant style upgrade.`,
        description: `<p>The <strong>${name}</strong> is crafted from premium heat-friendly synthetic fibre that looks natural, feels soft and blends seamlessly with your own hair.</p><h3>Why you'll love it</h3><ul><li>Natural-looking texture & colour</li><li>Lightweight and comfortable for all-day wear</li><li>Easy to attach and remove in minutes</li><li>Reusable with proper care</li></ul><h3>Care tips</h3><p>Detangle gently from the ends, wash occasionally with mild shampoo and store in a dry place.</p>`,
        tags: [CATEGORIES.find((c) => c.slug === cat).name.toLowerCase(), "lebene"],
        isTrending: flags.includes("t"),
        isFeatured: flags.includes("f"),
        isNewArrival: flags.includes("n"),
        optionName: variants.length ? (cat === "hair-bangs-buns" && name.includes("Punja") ? "Color" : "Size") : undefined,
        variants: variants.map(([label, p]) => ({ label, price: p, stock: 50 })),
        specs: [
          { name: "Material", value: "Premium synthetic fibre" },
          { name: "Reusable", value: "Yes" },
        ],
        salesCount: Math.floor(Math.random() * 60),
        sortOrder: i,
      });
      created++;
    }

    for (const b of BLOGS) {
      const slug = slugify(b.title);
      if (await Blog.exists({ slug })) continue;
      await Blog.create({ ...b, slug, coverImage: b.image });
    }

    await Coupon.updateOne(
      { code: "WELCOME10" },
      {
        $setOnInsert: {
          code: "WELCOME10",
          description: "10% off on your first order",
          type: "percent",
          value: 10,
          minOrder: 499,
          maxDiscount: 200,
          isActive: true,
          firstOrderOnly: true,
        },
      },
      { upsert: true }
    );

    invalidate("products", "categories", "blogs");
    return json({ ok: true, created });
  } catch (e) {
    return handleError(e);
  }
}
