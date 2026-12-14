/** @type {import('next').NextConfig} */
const nextConfig = {
  distDir: process.env.NEXT_DIST_DIR || ".next",
  experimental: {
    agentFeedback: true,
    serverActions: {
      bodySizeLimit: "10mb",
    },
  },
  cacheComponents: true,
  partialPrefetching: true,
  // Store content (products, blogs, pages, settings…) is cached but must update as soon
  // as it is changed in the admin panel – no rebuild needed:
  // - every admin save calls revalidateTag(tag, { expire: 0 }) → next request is fresh;
  // - stale: browsers re-check after 30s during client-side navigation (default is 5 min);
  // - revalidate: safety net – even changes made outside the admin panel (e.g. directly
  //   in MongoDB, or on another server instance) show up within a minute.
  cacheLife: {
    site: {
      stale: 30,
      revalidate: 60,
      expire: 60 * 60 * 24 * 365,
    },
  },
  serverExternalPackages: ["mongoose", "bcryptjs", "nodemailer"],
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "www.lebenehair.com" },
      { protocol: "https", hostname: "lebenehair.com" },
    ],
    qualities: [60, 75, 90],
  },
  async headers() {
    const base = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
    ];
    return [
      { source: "/:path*", headers: base },
      // The admin panel must never be embedded or cached by shared caches.
      {
        source: "/admin/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Cache-Control", value: "private, no-store" },
        ],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
