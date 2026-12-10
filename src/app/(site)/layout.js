import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import Analytics from "@/components/site/Analytics";
import StoreUI from "@/components/site/StoreUI";
import { StoreProvider } from "@/components/site/StoreProvider";
import { SocialIcon } from "@/components/site/SocialIcons";
import { getSettings } from "@/lib/data";
import { getSiteUrl, jsonLd, absUrl } from "@/lib/seo";

export default async function SiteLayout({ children }) {
  const [general, seo, shipping, siteUrl] = await Promise.all([
    getSettings("general"),
    getSettings("seo"),
    getSettings("shipping"),
    getSiteUrl(),
  ]);

  const org = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${siteUrl}/#organization`,
        name: seo.organizationName || general.siteName,
        url: siteUrl,
        logo: absUrl(siteUrl, seo.organizationLogo || general.logo),
        email: general.email,
        telephone: general.phoneDisplay,
        address: { "@type": "PostalAddress", streetAddress: general.address, addressCountry: "IN" },
        sameAs: Object.values(general.socials || {}).filter(Boolean),
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: siteUrl,
        name: general.siteName,
        publisher: { "@id": `${siteUrl}/#organization` },
        potentialAction: {
          "@type": "SearchAction",
          target: { "@type": "EntryPoint", urlTemplate: `${siteUrl}/shop?q={search_term_string}` },
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };

  return (
    <StoreProvider>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(org)} />
      <Header />
      <main className="min-h-[50vh]">{children}</main>
      <Footer />
      <StoreUI freeAbove={Number(shipping.freeAbove || 0)} />
      {general.whatsapp && (
        <a
          href={`https://wa.me/${general.whatsapp}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          className="wa-float fixed right-5 bottom-5 z-40 grid h-14 w-14 place-items-center rounded-full bg-[#25d366] text-white shadow-xl transition hover:scale-110"
        >
          <SocialIcon name="whatsapp" className="h-7 w-7" />
        </a>
      )}
      <Analytics />
    </StoreProvider>
  );
}
