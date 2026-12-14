import Image from "next/image";
import Link from "next/link";
import { Phone } from "lucide-react";
import PageBanner from "@/components/site/PageBanner";
import SocialLinks from "@/components/site/SocialIcons";
import Diamond from "@/components/site/Diamond";
import Faq from "@/components/site/Faq";
import Title from "@/components/site/Title";
import FeatureIcon from "@/components/site/FeatureIcon";
import { getSettings } from "@/lib/data";
import { jsonLd, systemPageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  return systemPageMetadata("about-us", "/about-us");
}

const VALUE_ICONS = ["long-hair", "smile", "palette", "award"];

/** Splits the heading on [img1]/[img2] tokens and places small images inline. */
function InlineHeading({ text = "", images = [], alts = [] }) {
  const parts = text.split(/(\[img\d\])/g);
  return (
    <h2 className="font-serif text-[26px] leading-[1.9] text-ink sm:text-[34px] lg:text-[40px] lg:leading-[2.15]">
      {parts.map((part, i) => {
        const m = part.match(/^\[img(\d)\]$/);
        if (!m) return <span key={i}>{part}</span>;
        const src = images[Number(m[1]) - 1];
        if (!src) return null;
        return (
          <span key={i} className="relative mx-2 inline-block h-14 w-14 overflow-hidden bg-white align-middle sm:h-20 sm:w-20 lg:h-24 lg:w-24">
            <Image src={src} alt={alts?.[Number(m[1]) - 1] || ""} fill sizes="96px" className="object-cover" />
          </span>
        );
      })}
    </h2>
  );
}

function Bubbles() {
  const b = [
    "top-[-4%] left-[32%] h-48 w-48 bg-white/20",
    "top-[22%] left-[12%] h-40 w-40 border border-white/25 bg-white/5",
    "top-[42%] left-[3%] h-16 w-16 border border-white/25 bg-white/10",
    "bottom-[10%] left-[45%] h-24 w-24 border border-white/20 bg-white/5",
    "top-[60%] right-[20%] h-44 w-44 bg-white/15",
    "top-[3%] right-[3%] h-10 w-10 border border-white/30",
    "bottom-[6%] right-[6%] h-16 w-16 border border-white/30 bg-white/10",
  ];
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      {b.map((c, i) => (
        <span key={i} className={`absolute rounded-full ${c}`} />
      ))}
    </div>
  );
}

export default async function AboutPage() {
  const [a, general] = await Promise.all([getSettings("about"), getSettings("general")]);
  const faqLd = a.faqs?.length && {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: a.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  return (
    <>
      <PageBanner variant="center" title={a.bannerTitle || "About Us"} image={a.bannerImage} alt={a.bannerImageAlt} crumbs={[{ label: "About Us" }]} />

      {/* INTRO */}
      <section className="bg-white py-14 lg:py-16">
        <div className="container-wide">
          <p className="lb-eyebrow">{a.eyebrow}</p>
          <div className="mt-4 max-w-[1180px]">
            <InlineHeading text={a.heading} images={a.inlineImages} alts={a.inlineImagesAlt} />
          </div>
          {a.stats?.length > 0 && (
            <div className="mt-8 grid max-w-[1000px] grid-cols-2 gap-8 sm:grid-cols-4">
              {a.stats.map((s) => (
                <div key={s.label} className="px-2">
                  <p className="font-serif text-[44px] leading-none text-ink-soft sm:text-[52px]">{s.value}</p>
                  <p className="mt-2 text-[13px] text-ink-soft uppercase">{s.label}</p>
                </div>
              ))}
            </div>
          )}
          <div className="mt-9 flex flex-wrap items-center gap-5 px-2">
            {a.buttonText && (
              <Link href={a.buttonLink || "/shop"} className="lb-btn-pink">
                <Diamond /> {a.buttonText}
              </Link>
            )}
            <a href={`tel:${general.phone}`} className="group flex items-center gap-4">
              <span className="grid h-[54px] w-[54px] place-items-center bg-pink transition group-hover:bg-blue">
                <Phone className="h-6 w-6 fill-white text-white" />
              </span>
              <span>
                <span className="block text-xl text-ink">{general.phoneDisplay}</span>
                <span className="text-[13px] text-ink-soft uppercase">Call Us Anytime</span>
              </span>
            </a>
          </div>
          <div className="mt-8 flex max-w-[840px] flex-wrap items-center gap-5 border-t border-[#ddd] px-2 pt-7">
            <span className="font-serif text-[18px] text-ink-soft">For Social Discussions:</span>
            <SocialLinks
              socials={general.socials}
              className="gap-3"
              itemClassName="grid h-9 w-9 place-items-center bg-[#444] text-white transition hover:bg-pink"
            />
          </div>
        </div>
      </section>

      {/* STORY */}
      <section className="relative overflow-hidden bg-blue text-white">
        <Bubbles />
        <div className="relative grid items-center lg:grid-cols-2">
          <div className="relative mx-auto aspect-square w-full max-w-[720px] self-end">
            <Image src={a.storyImage || "/Artboard-1-17.jpg"} alt={a.storyImageAlt || "LeBene hair buns"} fill sizes="(max-width:1024px) 100vw, 50vw" className="object-cover mix-blend-multiply" />
          </div>
          <div className="px-6 py-14 sm:px-10 lg:py-16 lg:pr-16">
            <h2 className="font-serif text-[32px] leading-[1.15] italic sm:text-[44px]">{a.storyHeading}</h2>
            <div className="mt-7 space-y-5 text-[15px] leading-relaxed whitespace-pre-line">
              {a.storyParagraphs?.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            {a.storyButtonText && (
              <Link href={a.storyButtonLink || "/shop"} className="lb-btn-white mt-8">
                <Diamond /> {a.storyButtonText}
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* LEADERSHIP */}
      <section className="bg-[#f9fafb] py-14 lg:py-16">
        <div className="container-wide grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
          <div>
            <p className="lb-eyebrow">{a.leadershipEyebrow}</p>
            <p className="mt-4 text-[16px] leading-[2] text-ink-soft">{a.leadershipText}</p>
            {a.futureEyebrow && <p className="lb-eyebrow mt-5">{a.futureEyebrow}</p>}
            {a.futureText && <p className="mt-4 text-[16px] leading-[2] text-ink-soft">{a.futureText}</p>}
            <ul className="mt-6 grid gap-x-8 gap-y-4 sm:grid-cols-2">
              {a.values?.map((v, i) => (
                <li key={v} className="flex items-center gap-3 font-serif text-[21px] text-ink">
                  <FeatureIcon name={VALUE_ICONS[i % VALUE_ICONS.length]} className="h-8 w-8 shrink-0 text-ink" strokeWidth={2.4} />
                  {v}
                </li>
              ))}
            </ul>
          </div>
          <div className="relative aspect-[634/368] w-full overflow-hidden">
            <Image src={a.leadershipImage || "/1.jpg"} alt={a.leadershipImageAlt || "LeBene hair shades"} fill sizes="(max-width:1024px) 100vw, 50vw" className="object-cover" />
          </div>
        </div>
      </section>

      {/* FAQ */}
      {a.faqs?.length > 0 && (
        <section className="bg-[#f7f7f7] py-14 lg:py-16">
          <div className="container-wide grid gap-8 lg:grid-cols-2 lg:gap-5">
            <div>
              <p className="px-3 text-[15px] font-medium text-ink-soft uppercase">{a.faqEyebrow}</p>
              <Title html={a.faqHeading} className="mt-4 lg:!text-[44px] [&_em]:!text-blue [&_em]:not-italic" />
              {a.faqImage && (
                <div className="relative mt-5 aspect-[652/322] w-full overflow-hidden">
                  <Image src={a.faqImage} alt={a.faqImageAlt || "LeBene wig shades"} fill sizes="(max-width:1024px) 100vw, 50vw" className="object-cover" />
                </div>
              )}
            </div>
            <Faq items={a.faqs} name="about-faq" />
          </div>
          {a.ctaHeading && (
            <div className="container-wide mt-10">
              <div className="flex flex-wrap items-center justify-between gap-6 border border-[#cfcfcf] bg-white px-8 py-8 sm:px-10">
                <div>
                  <h2 className="font-serif text-[28px] text-ink sm:text-[36px]">{a.ctaHeading}</h2>
                  {a.ctaText && <p className="mt-3 text-[15px] text-ink-soft">{a.ctaText}</p>}
                </div>
                <Link href="/contact-us" className="lb-btn-blue">
                  <Diamond /> Contact Us
                </Link>
              </div>
            </div>
          )}
          {faqLd && <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(faqLd)} />}
        </section>
      )}
    </>
  );
}
