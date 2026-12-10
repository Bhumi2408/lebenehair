import { DM_Sans, Playfair_Display } from "next/font/google";
import { getSettings } from "@/lib/data";
import "./globals.css";

const dmSans = DM_Sans({ variable: "--font-dm-sans", subsets: ["latin"], display: "swap" });
const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  style: ["normal", "italic"],
  display: "swap",
});

export async function generateMetadata() {
  const [seo, general] = await Promise.all([getSettings("seo"), getSettings("general")]);
  const siteUrl = seo.siteUrl || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  let metadataBase;
  try {
    metadataBase = new URL(siteUrl);
  } catch {
    metadataBase = new URL("http://localhost:3000");
  }
  const other = {};
  if (seo.bingVerification) other["msvalidate.01"] = seo.bingVerification;
  return {
    metadataBase,
    title: { default: seo.defaultTitle, template: seo.titleTemplate || `%s – ${general.siteName}` },
    description: seo.defaultDescription,
    keywords: seo.keywords,
    applicationName: general.siteName,
    authors: [{ name: general.siteName }],
    creator: general.siteName,
    publisher: general.siteName,
    formatDetection: { telephone: true, email: true, address: true },
    icons: { icon: general.favicon || "/logo.png", apple: general.favicon || "/logo.png" },
    robots: seo.allowIndexing === false ? { index: false, follow: false } : { index: true, follow: true },
    verification: {
      google: seo.googleVerification || undefined,
      other: Object.keys(other).length ? other : undefined,
    },
    openGraph: {
      type: "website",
      siteName: general.siteName,
      locale: "en_IN",
      title: seo.defaultTitle,
      description: seo.defaultDescription,
      images: seo.ogImage ? [seo.ogImage] : undefined,
    },
    twitter: { card: "summary_large_image", site: seo.twitterHandle || undefined },
  };
}

export const viewport = {
  themeColor: "#004996",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en-IN" className={`${dmSans.variable} ${playfair.variable}`}>
      <body className="min-h-screen antialiased" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
