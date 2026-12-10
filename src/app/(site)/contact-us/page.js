import { Clock, Mail, MapPin, Phone } from "lucide-react";
import PageBanner from "@/components/site/PageBanner";
import ContactForm from "@/components/site/ContactForm";
import SocialLinks from "@/components/site/SocialIcons";
import { getSettings } from "@/lib/data";
import { getSiteUrl, jsonLd, systemPageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  return systemPageMetadata("contact-us", "/contact-us");
}

export default async function ContactPage() {
  const [g, siteUrl] = await Promise.all([getSettings("general"), getSiteUrl()]);
  const cards = [
    { icon: MapPin, title: "Our Address", body: g.address },
    { icon: Phone, title: "Reach Us", body: g.phoneDisplay, href: `tel:${g.phone}` },
    { icon: Mail, title: "E-Mail Us", body: g.email, href: `mailto:${g.email}` },
    { icon: Clock, title: "Opening Hours", body: g.hours },
  ];
  const ld = {
    "@context": "https://schema.org",
    "@type": "Store",
    name: g.siteName,
    url: siteUrl,
    image: `${siteUrl}${g.logo}`,
    telephone: g.phoneDisplay,
    email: g.email,
    address: { "@type": "PostalAddress", streetAddress: g.address, addressLocality: "New Delhi", addressCountry: "IN" },
    openingHours: "Mo-Sa 11:00-19:00",
  };

  return (
    <>
      <PageBanner title="Contact Us" subtitle="Happy to help! At your service, always." crumbs={[{ label: "Contact Us" }]} />
      <section className="py-20">
        <div className="container-x">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {cards.map(({ icon: Icon, title, body, href }) => (
              <div key={title} className="group rounded-3xl border border-line p-7 transition hover:-translate-y-1 hover:border-pink hover:shadow-xl">
                <span className="grid h-14 w-14 place-items-center rounded-2xl bg-pink-soft text-pink transition group-hover:bg-pink group-hover:text-white">
                  <Icon className="h-6 w-6" />
                </span>
                <h2 className="mt-5 text-lg font-bold text-ink">{title}</h2>
                {href ? (
                  <a href={href} className="mt-1 block text-muted hover:text-pink">
                    {body}
                  </a>
                ) : (
                  <p className="mt-1 text-muted">{body}</p>
                )}
              </div>
            ))}
          </div>

          <div className="mt-16 grid gap-12 lg:grid-cols-2">
            <div>
              <p className="eyebrow">Get In Touch</p>
              <h2 className="section-title mt-3">
                <em>Branching</em> Out For You
              </h2>
              <p className="mt-4 text-muted">
                Questions about a product, shade matching, or your order? Send us a message and our team will get back to you within one business day.
              </p>
              <div className="mt-8">
                <ContactForm source="contact-page" />
              </div>
              <SocialLinks
                socials={g.socials}
                className="mt-8 gap-2"
                itemClassName="grid h-10 w-10 place-items-center rounded-full bg-cream text-navy transition hover:bg-pink hover:text-white"
              />
            </div>
            <div className="min-h-[420px] overflow-hidden rounded-3xl bg-cream">
              <iframe
                title="LeBene location"
                src={g.mapEmbed || `https://www.google.com/maps?q=${encodeURIComponent(g.address)}&output=embed`}
                className="h-full min-h-[420px] w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />
    </>
  );
}
