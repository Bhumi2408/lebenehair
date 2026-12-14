import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { getSettings } from "@/lib/data";
import { getSiteUrl, jsonLd, absUrl } from "@/lib/seo";

/**
 * Page title banner with breadcrumbs + BreadcrumbList JSON-LD.
 * crumbs: [{ label, href }] (last item = current page, href optional)
 */
export default async function PageBanner({ title, subtitle, crumbs = [], image, alt, variant }) {
  const [general, siteUrl] = await Promise.all([getSettings("general"), getSiteUrl()]);
  const all = [{ label: "Home", href: "/" }, ...crumbs];
  // Alt text of the banner photo: the page's own, or the default banner's (Settings → Default page banner).
  const bannerAlt = (image ? alt : general.pageBannerAlt) || "";
  const ld = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: all.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.label,
      ...(c.href ? { item: absUrl(siteUrl, c.href) } : {}),
    })),
  };

  if (variant === "center") {
    // Classic LeBene banner: blue tinted image, centred title, "Lebene / Page" crumbs.
    const crumbsCenter = [{ label: general.siteName || "Lebene", href: "/" }, ...crumbs];
    return (
      <section className="relative overflow-hidden bg-blue">
        <Image
          src={image || general.pageBanner || "/Lifespan.png"}
          alt={bannerAlt}
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-30 mix-blend-luminosity"
        />
        <div className="absolute inset-0 bg-blue/60" />
        <div className="container-x relative py-20 text-center sm:py-24">
          <h1 className="font-serif text-4xl text-white sm:text-[44px]">{title}</h1>
          <nav aria-label="Breadcrumb" className="mt-5 flex flex-wrap items-center justify-center gap-4 text-[16px] font-medium text-white">
            {crumbsCenter.map((c, i) => (
              <span key={i} className="flex items-center gap-4">
                {i > 0 && <span aria-hidden="true">/</span>}
                {c.href && i < crumbsCenter.length - 1 ? (
                  <Link href={c.href} className="hover:text-pink">
                    {c.label}
                  </Link>
                ) : (
                  <span>{c.label}</span>
                )}
              </span>
            ))}
          </nav>
        </div>
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />
      </section>
    );
  }

  return (
    <section className="relative overflow-hidden bg-navy-deep">
      <Image
        src={image || general.pageBanner || "/Lifespan.png"}
        alt={bannerAlt}
        fill
        priority
        sizes="100vw"
        className="object-cover object-right opacity-60"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-navy-deep via-navy-deep/80 to-transparent" />
      <div className="container-x relative py-16 sm:py-24">
        <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1.5 text-sm text-white/70">
          {all.map((c, i) => (
            <span key={i} className="flex items-center gap-1.5">
              {i > 0 && <ChevronRight className="h-3.5 w-3.5" />}
              {c.href && i < all.length - 1 ? (
                <Link href={c.href} className="hover:text-pink">
                  {c.label}
                </Link>
              ) : (
                <span className="text-white">{c.label}</span>
              )}
            </span>
          ))}
        </nav>
        <h1 className="max-w-3xl font-serif text-4xl leading-tight font-bold text-white sm:text-5xl lg:text-6xl">{title}</h1>
        {subtitle && <p className="mt-4 max-w-2xl text-lg text-white/80">{subtitle}</p>}
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />
    </section>
  );
}
