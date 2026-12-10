import { Suspense } from "react";
import ShopBanner from "@/components/site/ShopBanner";
import ProductListing, { ListingSkeleton } from "@/components/site/ProductListing";
import { getSettings } from "@/lib/data";
import { absUrl, getSiteUrl, jsonLd, systemPageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  return systemPageMetadata("shop", "/shop");
}

export default async function ShopPage({ searchParams }) {
  const [shop, siteUrl] = await Promise.all([getSettings("shop"), getSiteUrl()]);
  const crumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: absUrl(siteUrl, "/") },
      { "@type": "ListItem", position: 2, name: "Shop", item: absUrl(siteUrl, "/shop") },
    ],
  };
  return (
    <>
      <h1 className="sr-only">Shop Hair Extensions, Wigs, Toppers &amp; Accessories</h1>
      <ShopBanner banners={shop.banners || []} />
      <Suspense fallback={<ListingSkeleton />}>
        <ProductListing searchParams={searchParams} basePath="/shop" />
      </Suspense>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(crumbs)} />
    </>
  );
}
