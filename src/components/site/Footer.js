import Image from "next/image";
import Link from "next/link";
import { cacheLife, cacheTag } from "next/cache";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { getCategories, getSettings } from "@/lib/data";
import SocialLinks from "./SocialIcons";
import NewsletterForm from "./NewsletterForm";

export default async function Footer() {
  "use cache";
  cacheLife("site");
  cacheTag("settings", "categories");
  const [g, categories] = await Promise.all([getSettings("general"), getCategories()]);
  const year = new Date().getFullYear();

  const quick = [
    ["Home", "/"],
    ["About Us", "/about-us"],
    ["Shop", "/shop"],
    ["Blog", "/blog"],
    ["Contact Us", "/contact-us"],
    ["Track Order", "/track-order"],
  ];
  const help = [
    ["Terms & Conditions", "/terms-conditions"],
    ["Privacy Policy", "/privacy-policy"],
    ["Return & Refund", "/refund_returns"],
    ["Shipping Policy", "/shipping-policy"],
    ["Support", "/contact-us"],
  ];

  return (
    <footer className="relative overflow-hidden text-[#c0c0c0]">
      <Image src={g.footerBg || "/mullet-footer-bg-01.jpg"} alt={g.footerBgAlt || ""} fill sizes="100vw" className="object-cover" />
      <div className="absolute inset-0 bg-[#191919f0]" />

      <div className="relative">
        {/* Newsletter strip */}
        <div className="container-x pt-16">
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur md:flex-row md:items-center">
            <div>
              <p className="eyebrow">Stay in style</p>
              <h2 className="mt-2 font-serif text-2xl font-bold text-white sm:text-3xl">Get offers & hair tips in your inbox</h2>
            </div>
            <NewsletterForm />
          </div>
        </div>

        <div className="container-x grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
          <div>
            <Link href="/" className="inline-block rounded-2xl bg-white p-3">
              <Image src={g.logo || "/logo.png"} alt={g.logoAlt || g.siteName} width={375} height={262} className="h-16 w-auto" />
            </Link>
            <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-[#b4b4b4]">{g.footerAbout}</p>
            <SocialLinks
              socials={g.socials}
              className="mt-6 gap-2.5"
              itemClassName="grid h-10 w-10 place-items-center rounded-full bg-[#4d4c4c] text-white transition hover:bg-pink"
            />
          </div>

          <div>
            <h3 className="font-serif text-[1.6rem] font-semibold text-white">Quick Links</h3>
            <ul className="mt-5 space-y-3 text-[15px]">
              {quick.map(([l, h]) => (
                <li key={h + l}>
                  <Link href={h} className="transition hover:text-pink">
                    {l}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-serif text-[1.6rem] font-semibold text-white">Help</h3>
            <ul className="mt-5 space-y-3 text-[15px]">
              {help.map(([l, h]) => (
                <li key={l}>
                  <Link href={h} className="transition hover:text-pink">
                    {l}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-serif text-[1.6rem] font-semibold text-white">Contact Us</h3>
            <ul className="mt-5 space-y-4 text-[15px]">
              <li className="flex gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-white" />
                <span>{g.address}</span>
              </li>
              <li className="flex gap-3">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-white" />
                <a href={`tel:${g.phone}`} className="hover:text-pink">
                  {g.phoneDisplay}
                </a>
              </li>
              <li className="flex gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-white" />
                <a href={`mailto:${g.email}`} className="hover:text-pink">
                  {g.email}
                </a>
              </li>
              {g.hours && (
                <li className="flex gap-3">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-white" />
                  <span>{g.hours}</span>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="container-x">
          <div className="flex flex-col items-center justify-between gap-3 border-t border-[#999] pt-7 pb-24 text-center text-sm text-white sm:flex-row sm:pb-7 sm:text-left">
            <p>{(g.copyright || "").replace("{year}", year)}</p>
            {g.poweredBy && (
              <p>
                Powered by{" "}
                <a href={g.poweredByUrl || "#"} target="_blank" rel="noopener" className="font-semibold hover:text-pink">
                  {g.poweredBy}
                </a>
              </p>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
