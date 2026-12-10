// Default content used until the admin saves their own values.
// Everything here is editable from the admin panel.

export const DEFAULT_SETTINGS = {
  general: {
    siteName: "Lebene",
    tagline: "Redefine Yourself!",
    logo: "/logo.png",
    favicon: "",
    phone: "9811966306",
    phoneDisplay: "+91 98119 66306",
    whatsapp: "919811966306",
    email: "lebenehair@gmail.com",
    address: "E-155, near Kalyan Jewellers, Kamla Nagar, New Delhi, 110007",
    hours: "11:00 AM - 7:00 PM (Except Sunday)",
    mapEmbed: "",
    announcement: "Free shipping on prepaid orders above ₹999 · Cash on Delivery available",
    showAnnouncement: false,
    socials: {
      facebook: "https://www.facebook.com/share/1ASjDuhTKt/",
      instagram: "https://www.instagram.com/lebene_hair/",
      x: "https://x.com/lebenehair",
      youtube: "https://www.youtube.com/@lebenehairproducts",
    },
    footerAbout:
      "LeBene offers high-quality artificial hair extensions designed for effortless style, comfort, and confidence—without the salon price or upkeep.",
    copyright: "Copyright © {year} Lebene All Right Reserved",
    poweredBy: "Cybertricksmedia Pvt Ltd",
    poweredByUrl: "https://www.cybertricksmedia.com/",
    footerBg: "/mullet-footer-bg-01.jpg",
    pageBanner: "/Lifespan.png",
  },

  seo: {
    siteUrl: "",
    defaultTitle: "Lebene – Premium Hair Extensions, Wigs & Toppers in India",
    titleTemplate: "%s – Lebene",
    defaultDescription:
      "LeBene is an Indian brand for realistic, durable and easy-to-use artificial hair extensions, wigs, toppers, clip-ins, buns and hair accessories. Salon-like results without the salon price.",
    keywords:
      "hair extensions, hair topper, wigs, clip in hair extensions, hair bun, ponytail extension, artificial hair, Lebene",
    ogImage: "/AdobeStock_604523627-scaled.jpeg",
    twitterHandle: "@lebenehair",
    allowIndexing: true,
    googleVerification: "",
    bingVerification: "",
    gaId: "",
    gtmId: "",
    fbPixelId: "",
    headScripts: "",
    bodyScripts: "",
    robotsDisallow: "/admin\n/api\n/account\n/checkout\n/cart",
    organizationName: "Lebene",
    organizationLogo: "/logo.png",
  },

  payment: {
    razorpayEnabled: true,
    razorpayKeyId: "",
    razorpayKeySecret: "",
    razorpayWebhookSecret: "",
    codEnabled: true,
    codCharge: 0,
    codMaxOrder: 10000,
    currency: "INR",
  },

  shipping: {
    flatRate: 79,
    freeAbove: 999,
    taxPercent: 0,
    taxInclusive: true,
    estimatedDelivery: "3-7 business days",
    orderNotifyEmail: "",
  },

  home: {
    sections: {
      hero: false,
      why: true,
      marquee: true,
      about: true,
      chosen: true,
      experience: true,
      signature: true,
      spotlight: true,
      trending: true,
      banner: true,
      leadership: true,
      beforeAfter: true,
      faq: true,
      contact: true,
      testimonials: true,
      blogs: false,
    },
    heroSlides: [
      {
        image: "/shutterstock_2291579335-min.jpg",
        eyebrow: "Premium Artificial Hair",
        heading: "Redefine Yourself with LeBene",
        subheading: "Realistic, lightweight hair extensions, wigs & toppers made for real life.",
        buttonText: "Shop Now",
        buttonLink: "/shop",
      },
      {
        image: "/pngtree-four-wig-mannequins-with-different-colors-of-wavy-wigs-picture-image_3178537.png",
        eyebrow: "New Season Collection",
        heading: "Wigs That Look Natural, Feel Light",
        subheading: "Wearable colours and textures that blend seamlessly with your hair.",
        buttonText: "Explore Wigs",
        buttonLink: "/product-category/hair-wigs",
      },
      {
        image: "/AdobeStock_604523627-scaled.jpeg",
        eyebrow: "Instant Length & Volume",
        heading: "Salon Results, Without the Salon Price",
        subheading: "Clip-ins, toppers, buns & ponytails for every mood and moment.",
        buttonText: "Discover More",
        buttonLink: "/shop",
      },
    ],
    why: {
      eyebrow: "Why LeBene",
      heading: "Premium Artificial Hair, Made for Real Life",
      text:
        "LeBene is an Indian brand specializing in realistic, durable, and easy-to-use artificial hair extensions.\nEvery piece is crafted with attention to texture, color accuracy, and comfort — giving you salon-like results without the salon price.",
      image: "/AdobeStock_604523627-scaled.jpeg",
      buttonText: "Explore Our Products",
      buttonLink: "/shop",
      features: [
        { icon: "long-hair", title: "Instant Length", text: "Lightweight extensions for natural-looking long hair in minutes." },
        { icon: "volume", title: "Volume Boost", text: "Add fullness and body without damaging your natural hair." },
        { icon: "style", title: "Style Switch", text: "Change your look for occasions, events, or everyday glam." },
        { icon: "natural", title: "Natural Finish", text: "Realistic texture and colors that blend seamlessly." },
      ],
    },
    marquee: [
      "Paraben-Free",
      "Color-Safe",
      "Heat Protective",
      "Sulfate-Free",
      "Chemical-Free",
      "Natural Oils",
      "Non-Greasy",
      "Cruelty Free",
      "Nourishment",
      "Hydration",
      "Silicone-Free",
      "Lightweight",
    ],
    about: {
      eyebrow: "About Us",
      heading: "Instant Style, <em>Zero Stress,</em> Pure Confidence.",
      images: ["/mullet-h2-filler-slide-image-01.jpg", "/mullet-h2-filler-slide-image-02.jpg"],
      paragraphs: [
        "At LeBene, we believe great hair should be easy, affordable, and confidence-boosting. Not everyone wants the maintenance or cost of natural hair extensions, and that’s exactly where we come in.",
        "LeBene was created to offer high-quality artificial hair extensions that look natural, feel comfortable, and fit into everyday life. Whether you want instant length, added volume, or a fresh new look for a special occasion, our extensions are designed to blend seamlessly and style effortlessly.",
        "We focus on realistic textures, wearable colors, and lightweight designs so our products feel as good as they look. Every piece is thoughtfully developed to give you salon-like results without the salon price or upkeep.",
        "LeBene is for anyone who wants to experiment, express, and elevate their look, without stress. Simple. Stylish. Reliable.",
      ],
      buttonText: "Know More",
      buttonLink: "/about-us",
    },
    chosen: {
      eyebrow: "Chosen with Care",
      heading: "Top <em>Personalized</em> Products",
      perTab: 8,
    },
    experience: {
      eyebrow: "Our Industry Experience",
      image: "/Frot-Image.png",
      background: "/Lifespan.png",
      paragraphs: [
        "At LeBene, our strength comes from years of firsthand exposure to the hair and beauty industry, paired with a sharp understanding of what customers truly want:\nrealistic hair solutions, affordable pricing, and consistent quality.",
        "Hair is not just a product, it is confidence and confidence demands reliability. That’s how LeBene has been built. On deep industry understanding of hair textures, finish quality, shade matching, product durability, and customer expectations.",
        "We have seen how the market has evolved, what has worked, what has failed, and what modern consumers actually prefer. LeBene is the result of that experience. A brand focused on delivering high quality artificial hair extensions that look natural, feel comfortable, and stay dependable over time.",
        "Built on real learning, not assumptions",
        "LeBene’s approach is guided by practical industry knowledge from selecting materials to quality checks, packaging, customer feedback loops, and trend forecasting. Every improvement we make is backed by experience, not guesswork.",
      ],
      buttonText: "Know More",
      buttonLink: "/about-us",
    },
    signature: {
      eyebrow: "Discover The Best",
      heading: "Signature <em>Collection</em>",
      limit: 8,
    },
    spotlight: {
      productSlug: "",
      label: "",
      heading: "",
      subheading: "Easy-to-use clip-in hairpiece for instant volume and length",
      description: "",
      offerEndsAt: "",
      background: "/after2.jpg",
      images: [],
    },
    trending: {
      eyebrow: "Trending Products",
      heading: "Flawless Hair, <em>Instantly</em>",
      limit: 3,
      buttonText: "Shop Now",
      buttonLink: "/shop",
    },
    banner: {
      heading: "Because Good Hair Changes Everything",
      text: "Instant length, volume, and style without damage, stress, or commitment.",
      image: "/ii.jpg",
      buttonText: "Know More",
      buttonLink: "/about-us",
    },
    leadership: {
      eyebrow: "Leadership",
      text:
        "Prashant Kansal brings strong industry exposure and hands on understanding of the hair segment, product expectations, and consumer styling needs. Under his leadership, LeBene is focused on building a brand known for trust, value, and realistic aesthetics.",
      eyebrow2: "A Future Focused Brand",
      text2:
        "While our foundation is experience, our mindset is modern. LeBene continues to evolve by staying close to customers, monitoring global hair trends, and building products that match changing style preferences.",
      image: "/1.jpg",
      values: ["Instant Transformation", "Comfort First", "Wearable Colors", "Trusted Quality"],
    },
    beforeAfter: {
      eyebrow: "Proof That It Works",
      heading: "Unveiling Stunning <em>Results</em>",
      background: "/After-1.jpg",
      pairs: [
        { before: "/before4.jpg", after: "/after4.jpg" },
        { before: "/Before-1.jpg", after: "/After-1.jpg" },
        { before: "/before5.jpg", after: "/after5.jpg" },
      ],
    },
    faq: {
      eyebrow: "Find Your Perfect Match",
      heading: "Quick Answers, <em>No</em> Confusion",
      image: "/istockphoto-491992363-612x612-1.jpg",
      ctaHeading: "Need More Details? We've Got You!",
      ctaText: "We're here to help you choose the perfect style.",
      items: [
        { q: "What is LeBene known for?", a: "Affordable, realistic-looking hair extensions." },
        { q: "Are LeBene extensions made from natural hair?", a: "No, they are made from premium synthetic fibres." },
        { q: "Do artificial extensions look natural?", a: "Yes, when matched with the right shade and blended properly." },
        { q: "How long do LeBene extensions last?", a: "Weeks to months, depending on usage and care." },
        { q: "Are the extensions reusable?", a: "Yes, most products can be reused multiple times." },
        { q: "Can extensions cause hair fall?", a: "Not if used correctly and removed gently." },
      ],
    },
    contact: {
      eyebrow: "Have a Question?",
      heading: "Need Help Choosing the Right Hair? <em>We’re Here for You.</em>",
      image: "/after2.jpg",
    },
    testimonials: {
      eyebrow: "Why People Trust Us",
      heading: "Client <em>Reviews</em>",
      items: [
        { name: "Siddhant", rating: 5, text: "Quality products at reasonable prices. Ordering se lekar delivery tak sab kuch hassle-free raha. Future me bhi yahin se purchase karunga." },
        { name: "Sonal", rating: 5, text: "Excellent experience overall! Website par products clearly listed hain aur ordering process kaafi simple hai. Delivery time par mili aur quality bhi expected se achhi thi." },
        { name: "Vedansh", rating: 5, text: "Very professional service. Product description bilkul accurate thi aur packaging bhi kaafi achhi thi. Definitely recommend karunga." },
        { name: "Niharika", rating: 5, text: "Smooth checkout process and fast delivery. The clip-in extension looks totally natural." },
      ],
    },
    blogs: {
      eyebrow: "From Our Journal",
      heading: "Hair Tips & Style <em>Guides</em>",
      limit: 3,
    },
  },

  about: {
    bannerTitle: "About Us",
    bannerImage: "/Lifespan.png",
    eyebrow: "About Our Wigs",
    // Use [img1] and [img2] to place the two small inline images inside the heading.
    heading: "Discover The Most Fashionable Wigs [img1] That Are Sure To Be Comfy, [img2] High-Quality, Trendy, Premium, And Ultra-Comfortable. Hold, Shine & Define Your Style Today!",
    inlineImages: ["/home2-1-before-1.jpg", "/after2.jpg"],
    stats: [
      { value: "8K", label: "Happy Clients" },
      { value: "60K", label: "Wig Specialists" },
      { value: "22+", label: "Years of Service" },
      { value: "36M", label: "Products Sold" },
    ],
    buttonText: "Explore Our Products",
    buttonLink: "/shop",
    storyHeading: "Designed to Look Natural, Made to Feel Light.",
    storyImage: "/Artboard-1-17.jpg",
    storyParagraphs: [
      "LeBene is an Indian hair brand specializing in premium artificial hair extensions crafted for realism, durability, and comfort. Our product range is designed for daily wear as well as special occasions, making stylish hair accessible to a wider audience.",
      "We combine modern manufacturing techniques with deep attention to finish, texture, and color accuracy. The result is artificial hair that closely mimics the appearance of natural hair while remaining lightweight and easy to maintain.",
      "At LeBene, quality control is central to everything we do. Each product is checked to ensure consistency, longevity, and customer satisfaction. We continuously refine our designs based on customer feedback and evolving fashion trends.",
      "Our mission is simple:\nto make beautiful hair achievable without high costs, complicated care routines, or long commitments.",
      "LeBene stands for confidence, convenience, and conscious styling.",
    ],
    storyButtonText: "Explore Our Collection",
    storyButtonLink: "/shop",
    leadershipEyebrow: "Leadership",
    leadershipText:
      "Akshit Kansal brings strong industry exposure and hands on understanding of the hair segment, product expectations, and consumer styling needs. Under his leadership, LeBene is focused on building a brand known for trust, value, and realistic aesthetics.",
    futureEyebrow: "A Future Focused Brand",
    futureText:
      "While our foundation is experience, our mindset is modern. LeBene continues to evolve by staying close to customers, monitoring global hair trends, and building products that match changing style preferences.",
    leadershipImage: "/1.jpg",
    values: ["Instant Transformation", "Comfort First", "Wearable Colors", "Trusted Quality"],
    faqEyebrow: "Everything You Need to Know About LeBene",
    faqHeading: "Quick Helpful <em>Answers</em>",
    faqImage: "/istockphoto-491992363-612x612-1.jpg",
    faqs: [
      { q: "Can I wear them daily?", a: "Yes, you can" },
      { q: "Can I wash the extensions?", a: "Yes, occasionally with mild shampoo and cold/lukewarm water." },
      { q: "Can I colour or dye synthetic extensions?", a: "No, synthetic hair cannot be dyed like natural hair." },
      { q: "How do I maintain the extensions?", a: "Detangle gently, store properly, and avoid excess heat." },
      { q: "Are they good for weddings/parties?", a: "Yes, perfect for instant length and volume." },
      { q: "Do you deliver across India?", a: "Yes, we ship across India." },
    ],
    ctaHeading: "Need More Details? We’ve Got You!",
    ctaText: "We’re here to help you choose the perfect style.",
  },

  shop: {
    banners: [
      { image: "/Untitled-design-12-scaled.png", alt: "Luxurious Hair Extensions & Wigs", link: "" },
      { image: "/Untitled-design-11-scaled.png", alt: "Premium Hair Wigs & Extensions", link: "" },
      { image: "/Untitled-design-13-scaled.png", alt: "Wig Fix Tape & Hair System Accessories", link: "/product-category/hairs-accessories" },
    ],
    perPage: 16,
    showCategoryBar: true,
  },
};

// Pages with fixed templates. Admin can manage their SEO (and content where applicable).
export const SYSTEM_PAGES = [
  { slug: "home", title: "Home", path: "/" },
  { slug: "shop", title: "Shop", path: "/shop" },
  { slug: "blog", title: "Blog", path: "/blog" },
  { slug: "about-us", title: "About Us", path: "/about-us" },
  { slug: "contact-us", title: "Contact Us", path: "/contact-us" },
  { slug: "cart", title: "Cart", path: "/cart" },
  { slug: "checkout", title: "Checkout", path: "/checkout" },
  { slug: "wishlist", title: "Wishlist", path: "/wishlist" },
  { slug: "track-order", title: "Track Order", path: "/track-order" },
  { slug: "account", title: "My Account", path: "/account" },
];

// FALLBACK SEO for store pages – used only when the admin leaves a field empty.
// `title` goes through the global title template (Admin → SEO → Title template).
// The homepage has no fallback here: it always uses Admin → SEO → Global (default title & description).
export const DEFAULT_PAGE_SEO = {
  home: {},
  shop: {
    title: "Shop Hair Extensions, Wigs, Toppers & Accessories",
    description:
      "Browse the full LeBene collection of hair toppers, wigs, clip-in extensions, bangs, buns and hair accessories. Best prices with fast delivery across India.",
  },
  blog: {
    title: "Blog – Hair Care Tips, Styling Guides & Trends",
    description: "Hair extension care tips, styling guides and the latest trends from the LeBene team.",
  },
  "about-us": {
    title: "About Us",
    description:
      "LeBene is an Indian hair brand offering high-quality artificial hair extensions that look natural, feel light and fit into everyday life.",
  },
  "contact-us": {
    title: "Contact Us",
    description:
      "Get in touch with LeBene. Call +91 98119 66306 or visit us at Kamla Nagar, New Delhi. We're happy to help you choose the perfect hair.",
  },
  cart: { title: "Your Cart", noindex: true },
  checkout: { title: "Checkout", noindex: true },
  wishlist: { title: "Wishlist", noindex: true },
  "track-order": { title: "Track Your Order" },
  account: { title: "My Account", noindex: true },
};

// Older versions pre-filled these values into the page editor, so saving a page
// stored them as if the admin had typed them. They are ignored so the global
// SEO settings and title template apply again.
const LEGACY_PAGE_SEO = new Set([
  "Lebene – Premium Hair Extensions, Wigs & Toppers in India",
  "Shop realistic hair extensions, wigs, hair toppers, clip-ins, buns and ponytails from LeBene. Lightweight, natural-looking and affordable. COD available across India.",
  "Shop Hair Extensions, Wigs, Toppers & Accessories | Lebene",
  "Browse the full LeBene collection of hair toppers, wigs, clip-in extensions, bangs, buns and hair accessories. Best prices with fast delivery across India.",
  "Blog – Hair Care Tips, Styling Guides & Trends | Lebene",
  "Hair extension care tips, styling guides and the latest trends from the LeBene team.",
  "About Us – Lebene | Premium Artificial Hair Brand",
  "LeBene is an Indian hair brand offering high-quality artificial hair extensions that look natural, feel light and fit into everyday life.",
  "Contact Us – Lebene Hair, Kamla Nagar, New Delhi",
  "Get in touch with LeBene. Call +91 98119 66306 or visit us at Kamla Nagar, New Delhi. We're happy to help you choose the perfect hair.",
  "Your Cart – Lebene",
  "Checkout – Lebene",
  "Wishlist – Lebene",
  "Track Your Order – Lebene",
  "My Account – Lebene",
]);

/** Keeps only values the admin really entered (drops empty and legacy pre-filled values). */
export function cleanPageSeo(seo = {}) {
  const out = {};
  for (const [k, v] of Object.entries(seo || {})) {
    if (v === "" || v == null || v === false) continue;
    if (typeof v === "string" && LEGACY_PAGE_SEO.has(v.trim())) continue;
    out[k] = v;
  }
  return out;
}

// CMS pages that exist by default (editable & deletable from admin).
export const DEFAULT_CUSTOM_PAGES = [
  {
    slug: "terms-conditions",
    title: "Terms & Conditions",
    content:
      "<p>Welcome to LeBene. By accessing or purchasing from this website you agree to the following terms and conditions.</p><h2>Products</h2><p>All products are artificial (synthetic fibre) hair products. Colours may slightly vary due to screen settings and photography lighting.</p><h2>Pricing</h2><p>All prices are listed in Indian Rupees (INR) and are inclusive of applicable taxes unless stated otherwise. We reserve the right to change prices without prior notice.</p><h2>Orders</h2><p>We reserve the right to cancel any order in case of pricing errors, stock unavailability or suspected fraudulent activity. In such cases a full refund will be issued.</p><h2>Contact</h2><p>For any questions about these terms, please contact us at lebenehair@gmail.com.</p>",
  },
  {
    slug: "privacy-policy",
    title: "Privacy Policy",
    content:
      "<p>Your privacy is important to us. This policy explains what information we collect and how we use it.</p><h2>Information we collect</h2><p>We collect your name, email, phone number and shipping address when you place an order or contact us.</p><h2>How we use it</h2><p>We use your information only to process orders, provide customer support and, if you opt in, send updates about offers.</p><h2>Payments</h2><p>Online payments are processed securely by Razorpay. We never store your card or UPI details.</p><h2>Contact</h2><p>For privacy related queries email lebenehair@gmail.com.</p>",
  },
  {
    slug: "refund_returns",
    title: "Return & Refund Policy",
    content:
      "<p>We want you to love your LeBene purchase.</p><h2>Returns</h2><p>Due to hygiene reasons, hair products can be returned only if they are unused, in original packaging and reported within 48 hours of delivery with an unboxing video.</p><h2>Damaged or wrong product</h2><p>If you receive a damaged or wrong product, contact us within 48 hours with photos and we will arrange a replacement.</p><h2>Refunds</h2><p>Approved refunds are processed to the original payment method within 5–7 business days.</p>",
  },
  {
    slug: "shipping-policy",
    title: "Shipping Policy",
    content:
      "<p>We ship across India.</p><h2>Dispatch</h2><p>Orders are dispatched within 1–2 business days.</p><h2>Delivery time</h2><p>Delivery usually takes 3–7 business days depending on your location.</p><h2>Shipping charges</h2><p>Free shipping on orders above ₹999. A flat shipping fee applies to orders below that amount.</p><h2>Tracking</h2><p>Once shipped, you will receive a tracking number. You can also track your order from the Track Order page.</p>",
  },
];

export const ABOUT_DEFAULT_CONTENT =
  "<p>LeBene is an Indian hair brand built to make beautiful hair simple. We combine modern manufacturing with close attention to finish, texture and colour so every piece looks natural and feels light.</p><p>Each product goes through careful quality control, and we constantly refine our range based on real customer feedback and global hair trends.</p><p>Our mission is to make beautiful hair achievable without high costs, complicated care routines, or long commitments.</p><p><strong>LeBene stands for confidence, convenience, and conscious styling.</strong></p>";

export const ABOUT_FAQS = [
  { q: "Can I wear them daily?", a: "Yes, you can." },
  { q: "Can I wash the extensions?", a: "Yes, occasionally with mild shampoo and cold/lukewarm water." },
  { q: "Can I colour or dye synthetic extensions?", a: "No, synthetic hair cannot be dyed like natural hair." },
  { q: "How do I maintain the extensions?", a: "Detangle gently, store properly, and avoid excess heat." },
  { q: "Are they good for weddings/parties?", a: "Yes, perfect for instant length and volume." },
  { q: "Do you deliver across India?", a: "Yes, we ship across India." },
];
