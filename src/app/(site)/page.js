import Image from "next/image";
import Link from "next/link";
import { Phone } from "lucide-react";
import HeroSlider from "@/components/site/HeroSlider";
import ProductTabs from "@/components/site/ProductTabs";
import Carousel from "@/components/site/Carousel";
import MiniProductCard from "@/components/site/MiniProductCard";
import Countdown from "@/components/site/Countdown";
import BeforeAfter from "@/components/site/BeforeAfter";
import ContactForm from "@/components/site/ContactForm";
import FeatureIcon from "@/components/site/FeatureIcon";
import Stars from "@/components/site/Stars";
import Diamond from "@/components/site/Diamond";
import Faq from "@/components/site/Faq";
import Title from "@/components/site/Title";
import SocialLinks from "@/components/site/SocialIcons";
import { SpotlightBuy, SpotlightGallery, TrendingBuy } from "@/components/site/Spotlight";
import { getBlogs, getCategories, getProductBySlug, getProducts, getSettings } from "@/lib/data";
import { jsonLd, systemPageMetadata } from "@/lib/seo";
import { formatDate, formatPrice, priceRange, stripHtml, truncate } from "@/lib/utils";

export async function generateMetadata() {
  return systemPageMetadata("home", "/");
}

const VALUE_ICONS = ["long-hair", "smile", "palette", "award"];

function PriceText({ product }) {
  const r = priceRange(product);
  return r.min === r.max ? formatPrice(r.min) : `${formatPrice(r.min)} – ${formatPrice(r.max)}`;
}

export default async function HomePage() {
  const [home, general, categories] = await Promise.all([getSettings("home"), getSettings("general"), getCategories()]);
  const S = home.sections || {};

  const chosenCats = categories.filter((c) => c.showOnHome !== false && !c.parent).slice(0, 6);
  const [tabs, signature, trending, blogs] = await Promise.all([
    S.chosen
      ? Promise.all(
          chosenCats.map(async (c) => ({
            name: c.name,
            slug: c.slug,
            products: (await getProducts({ category: c.slug, limit: home.chosen.perTab || 8 })).items,
          }))
        )
      : [],
    S.signature ? getProducts({ flag: "featured", limit: home.signature.limit || 8 }) : { items: [] },
    S.trending ? getProducts({ flag: "trending", limit: home.trending.limit || 3 }) : { items: [] },
    S.blogs ? getBlogs({ limit: home.blogs.limit || 3 }) : { items: [] },
  ]);

  let spotlight = null;
  if (S.spotlight) {
    const slug = home.spotlight.productSlug || trending.items[0]?.slug || signature.items[0]?.slug;
    if (slug) spotlight = await getProductBySlug(slug);
  }

  const faqLd = S.faq &&
    home.faq.items?.length && {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: home.faq.items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    };

  const heroIsSlider = S.hero && home.heroSlides?.length > 0;

  return (
    <>
      {heroIsSlider && <HeroSlider slides={home.heroSlides} />}

      {/* WHY LEBENE (hero) + MARQUEE */}
      {(S.why || S.marquee) && (
        <section className="relative overflow-hidden bg-[#2b2522]">
          <Image src={home.why.image || "/AdobeStock_604523627-scaled.jpeg"} alt={home.why.imageAlt || ""} fill priority sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-black/60" />
          {S.why && (
            <div className="container-x relative pt-24 pb-16 text-center text-white lg:pt-40 lg:pb-20">
              <p className="text-[15px] font-medium tracking-wide uppercase">{home.why.eyebrow}</p>
              <Title
                as={heroIsSlider ? "h2" : "h1"}
                italic
                html={home.why.heading}
                className="mx-auto mt-4 max-w-5xl !text-white sm:!text-[48px] lg:!text-[56px]"
              />
              <p className="mx-auto mt-5 max-w-4xl text-[15px] leading-relaxed whitespace-pre-line text-white/90">{home.why.text}</p>
              {home.why.features?.length > 0 && (
                <div className="mx-auto mt-12 max-w-[1240px] px-6 sm:px-10">
                  <Carousel itemClass="w-full px-3 sm:w-1/2 lg:w-1/4" arrows="light" label="Why LeBene">
                    {home.why.features.map((f, i) => (
                      <div key={i} className="text-center">
                        <FeatureIcon name={f.icon} className="mx-auto h-16 w-16 text-white" />
                        <h3 className="mt-3 font-serif text-[28px] font-semibold">{f.title}</h3>
                        <p className="mx-auto mt-2 max-w-[230px] text-[13px] leading-relaxed font-medium uppercase">{f.text}</p>
                      </div>
                    ))}
                  </Carousel>
                </div>
              )}
              <div className="mt-14 flex flex-wrap items-center justify-center gap-5">
                {home.why.buttonText && (
                  <Link href={home.why.buttonLink || "/shop"} className="lb-btn-white">
                    <Diamond /> {home.why.buttonText}
                  </Link>
                )}
                <a href={`tel:${general.phone}`} className="group flex items-center gap-4 text-left">
                  <span className="grid h-[54px] w-[54px] place-items-center bg-pink transition group-hover:bg-blue">
                    <Phone className="h-6 w-6 fill-white text-white" />
                  </span>
                  <span>
                    <span className="block text-xl">{general.phoneDisplay}</span>
                    <span className="text-[13px] font-semibold uppercase">Call Us Anytime</span>
                  </span>
                </a>
              </div>
            </div>
          )}
          {!S.why && !heroIsSlider && <h1 className="sr-only">{general.siteName}</h1>}
          {S.marquee && home.marquee?.length > 0 && (
            <div className="relative overflow-hidden bg-black/45 py-3.5" aria-hidden="true">
              <div className="animate-marquee flex w-max gap-7 whitespace-nowrap">
                {[...home.marquee, ...home.marquee].map((m, i) => (
                  <span key={i} className="text-[26px] text-white">
                    {m}
                  </span>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* ABOUT */}
      {S.about && (
        <section className="bg-[#f9fafb] py-16 lg:py-24">
          <div className="container-wide">
            <div className="flex flex-wrap items-start justify-between gap-6">
              <div className="max-w-xl">
                <p className="lb-eyebrow">{home.about.eyebrow}</p>
                <Title italic html={home.about.heading} className="mt-4" />
              </div>
              {home.about.buttonText && (
                <Link href={home.about.buttonLink || "/about-us"} className="lb-btn-blue">
                  <Diamond /> {home.about.buttonText}
                </Link>
              )}
            </div>
            <div className="mt-12 grid items-center gap-12 lg:grid-cols-[1.3fr_1fr]">
              <div className="relative mx-auto aspect-[759/585] w-full max-w-[800px]">
                {home.about.images?.[0] && (
                  <div className="absolute top-[6.3%] left-0 h-[93.7%] w-[50.6%] overflow-hidden rounded-[43%]">
                    <Image src={home.about.images[0]} alt={home.about.imagesAlt?.[0] || "LeBene hair styling"} fill sizes="(max-width:1024px) 50vw, 25vw" className="object-cover" />
                  </div>
                )}
                {home.about.images?.[1] && (
                  <div className="absolute top-0 right-0 h-[93.5%] w-[51.8%] overflow-hidden rounded-[43%]">
                    <Image src={home.about.images[1]} alt={home.about.imagesAlt?.[1] || "Natural looking LeBene hair"} fill sizes="(max-width:1024px) 50vw, 25vw" className="object-cover" />
                  </div>
                )}
              </div>
              <div className="space-y-6 text-[16px] leading-[2] text-ink-soft">
                {home.about.paragraphs?.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* CHOSEN WITH CARE */}
      {S.chosen && tabs.length > 0 && (
        <section className="bg-[#f7f7f7] py-16 lg:py-20">
          <div className="container-wide">
            <div className="text-center">
              <p className="lb-eyebrow">{home.chosen.eyebrow}</p>
              <Title italic html={home.chosen.heading} className="mt-3" />
            </div>
            <div className="mt-6">
              <ProductTabs tabs={tabs} />
            </div>
          </div>
        </section>
      )}

      {/* EXPERIENCE */}
      {S.experience && (
        <section className="relative overflow-hidden bg-blue py-16 text-white lg:py-24">
          {home.experience.background && (
            <Image src={home.experience.background} alt={home.experience.backgroundAlt || ""} fill sizes="100vw" className="object-cover opacity-15 mix-blend-luminosity" />
          )}
          <div className="container-x relative grid items-center gap-12 lg:grid-cols-2">
            <div className="relative mx-auto aspect-square w-full max-w-[560px]">
              <Image src={home.experience.image} alt={home.experience.imageAlt || "LeBene men's wig"} fill sizes="(max-width:1024px) 100vw, 45vw" className="object-contain" />
            </div>
            <div>
              <p className="lb-eyebrow-light">{home.experience.eyebrow}</p>
              <div className="mt-6 space-y-5 text-[15px] leading-relaxed whitespace-pre-line">
                {(home.experience.paragraphs?.length
                  ? home.experience.paragraphs
                  : [home.experience.text, home.experience.subheading, home.experience.subtext].filter(Boolean)
                ).map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
              {home.experience.buttonText && (
                <Link href={home.experience.buttonLink || "/about-us"} className="lb-btn-white mt-8">
                  <Diamond /> {home.experience.buttonText}
                </Link>
              )}
            </div>
          </div>
        </section>
      )}

      {/* SIGNATURE COLLECTION */}
      {S.signature && signature.items.length > 0 && (
        <section className="bg-[#f7f7f7] py-16 lg:py-20">
          <div className="container-wide">
            <div className="text-center">
              <p className="lb-eyebrow">{home.signature.eyebrow}</p>
              <Title italic html={home.signature.heading} className="mt-3" />
            </div>
            <div className="mt-8">
              <Carousel itemClass="w-1/2 px-1.5 sm:w-1/3 sm:px-2 lg:w-1/5" label="Signature collection">
                {signature.items.map((p) => (
                  <MiniProductCard key={p._id} product={p} />
                ))}
              </Carousel>
            </div>
          </div>
        </section>
      )}

      {/* SPOTLIGHT / DEAL */}
      {S.spotlight && spotlight && (
        <section className="relative overflow-hidden bg-blue py-16 text-white lg:py-20">
          {home.spotlight.background && (
            <Image src={home.spotlight.background} alt={home.spotlight.backgroundAlt || ""} fill sizes="100vw" className="object-cover opacity-10 mix-blend-luminosity" />
          )}
          <div className="container-wide relative grid items-center gap-12 lg:grid-cols-2">
            <SpotlightGallery
              name={spotlight.name}
              images={home.spotlight.images?.length ? home.spotlight.images : spotlight.images.map((i) => i.url)}
            />
            <div>
              <p className="text-[15px] font-medium uppercase">{home.spotlight.label || spotlight.category?.name}</p>
              <h2 className="mt-3 font-serif text-[34px] leading-tight sm:text-[44px]">{home.spotlight.heading || spotlight.name}</h2>
              {home.spotlight.subheading && <p className="mt-2 font-serif text-[20px]">{home.spotlight.subheading}</p>}
              {spotlight.ratingCount > 0 && <Stars value={spotlight.ratingAvg} className="mt-3" />}
              <p className="mt-4 text-[18px]">
                <PriceText product={spotlight} />
                {!spotlight.variants?.length && spotlight.salePrice > 0 && spotlight.salePrice < spotlight.price && (
                  <del className="ml-3 text-white/60">{formatPrice(spotlight.price)}</del>
                )}
              </p>
              <p className="mt-8 mb-3 font-serif text-[18px]">Offer Ends In:</p>
              <Countdown target={home.spotlight.offerEndsAt} />
              {(home.spotlight.description || spotlight.shortDescription) && (
                <p className="mt-8 text-[15px] leading-relaxed">
                  {home.spotlight.description || truncate(stripHtml(spotlight.shortDescription), 260)}
                </p>
              )}
              <div className="mt-6">
                <SpotlightBuy product={spotlight} />
              </div>
              <div className="mt-6 space-y-3 border-t border-white/30 pt-8 text-[15px]">
                {spotlight.sku && <p>SKU: {spotlight.sku}</p>}
                {spotlight.category && (
                  <p>
                    <b>Categories:</b>{" "}
                    <Link href={`/product-category/${spotlight.category.slug}`} className="hover:underline">
                      {spotlight.category.name}
                    </Link>
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* TRENDING + BANNER */}
      {((S.trending && trending.items.length > 0) || S.banner) && (
        <section className="bg-[#f9fafb] py-16 lg:py-20">
          <div className="container-wide grid gap-8 lg:grid-cols-2">
            {S.trending && trending.items.length > 0 && (
              <div className="flex flex-col">
                <p className="lb-eyebrow">{home.trending.eyebrow}</p>
                <Title html={home.trending.heading} className="mt-3" />
                <ul className="mt-6 space-y-8">
                  {trending.items.map((p) => (
                    <li key={p._id} className="flex items-center gap-5 sm:pl-6">
                      <Link href={`/product/${p.slug}`} className="relative h-[110px] w-[110px] shrink-0 overflow-hidden bg-white sm:h-[140px] sm:w-[140px]">
                        <Image src={p.images?.[0]?.url || "/c1-1.jpg"} alt={p.images?.[0]?.alt || p.name} fill sizes="140px" className="object-cover" />
                      </Link>
                      <div className="min-w-0 flex-1">
                        {p.ratingCount > 0 && <Stars value={p.ratingAvg} size="h-3.5 w-3.5" />}
                        <h3 className="mt-1 font-serif text-[20px] leading-snug text-ink sm:text-[24px]">
                          <Link href={`/product/${p.slug}`} className="hover:text-pink">
                            {p.name}
                          </Link>
                        </h3>
                        <p className="mt-2 text-[17px] text-ink-soft">
                          <PriceText product={p} />
                        </p>
                        <div className="mt-3 sm:hidden">
                          <TrendingBuy product={p} />
                        </div>
                      </div>
                      <div className="hidden sm:block">
                        <TrendingBuy product={p} />
                      </div>
                    </li>
                  ))}
                </ul>
                {home.trending.buttonText && (
                  <Link href={home.trending.buttonLink || "/shop"} className="lb-btn-pink mt-8 w-full">
                    <Diamond /> {home.trending.buttonText}
                  </Link>
                )}
              </div>
            )}
            {S.banner && (
              <div className="relative min-h-[480px] overflow-hidden lg:min-h-[710px]">
                <Image src={home.banner.image} alt={home.banner.imageAlt || ""} fill sizes="(max-width:1024px) 100vw, 50vw" className="object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-7 text-white sm:p-8">
                  <h2 className="font-serif text-[28px] leading-[1.15] sm:text-[36px] lg:text-[44px]">{home.banner.heading}</h2>
                  <p className="mt-4 text-[15px]">{home.banner.text}</p>
                  {home.banner.buttonText && (
                    <Link href={home.banner.buttonLink || "/about-us"} className="lb-btn-blue mt-6">
                      <Diamond /> {home.banner.buttonText}
                    </Link>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* LEADERSHIP */}
      {S.leadership && (
        <section className="bg-[#f9fafb] pb-16 lg:pb-20">
          <div className="container-wide grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
            <div className="relative aspect-[634/360] w-full overflow-hidden">
              <Image src={home.leadership.image} alt={home.leadership.imageAlt || "LeBene hair colours"} fill sizes="(max-width:1024px) 100vw, 50vw" className="object-cover" />
            </div>
            <div>
              <p className="lb-eyebrow">{home.leadership.eyebrow}</p>
              <p className="mt-4 text-[16px] leading-[2] text-ink-soft">{home.leadership.text}</p>
              {home.leadership.eyebrow2 && <p className="lb-eyebrow mt-5">{home.leadership.eyebrow2}</p>}
              {home.leadership.text2 && <p className="mt-4 text-[16px] leading-[2] text-ink-soft">{home.leadership.text2}</p>}
              <ul className="mt-6 grid gap-x-8 gap-y-4 sm:grid-cols-2">
                {home.leadership.values?.map((v, i) => (
                  <li key={v} className="flex items-center gap-3 font-serif text-[21px] text-ink">
                    <FeatureIcon name={VALUE_ICONS[i % VALUE_ICONS.length]} className="h-8 w-8 shrink-0 text-ink" strokeWidth={2.4} />
                    {v}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* BEFORE / AFTER */}
      {S.beforeAfter && home.beforeAfter.pairs?.length > 0 && (
        <section className="relative overflow-hidden bg-pink py-16 lg:py-20">
          {home.beforeAfter.background && (
            <Image src={home.beforeAfter.background} alt={home.beforeAfter.backgroundAlt || ""} fill sizes="100vw" className="object-cover opacity-20 mix-blend-luminosity" />
          )}
          <div className="relative px-4 sm:px-7">
            <div className="text-center">
              <p className="lb-eyebrow-light">{home.beforeAfter.eyebrow}</p>
              <Title html={home.beforeAfter.heading} className="mt-3 !text-white [&_em]:!text-white" />
            </div>
            <div className="mx-auto mt-10 grid max-w-[1400px] gap-5 md:grid-cols-3">
              {home.beforeAfter.pairs.map((p, i) => (
                <BeforeAfter key={i} before={p.before} after={p.after} alt={`Transformation ${i + 1}`} beforeAlt={p.beforeAlt} afterAlt={p.afterAlt} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FAQ */}
      {S.faq && home.faq.items?.length > 0 && (
        <section className="bg-[#f7f7f7] py-16 lg:py-20">
          <div className="container-wide grid gap-8 lg:grid-cols-2 lg:gap-5">
            <div>
              <p className="lb-eyebrow-navy">{home.faq.eyebrow}</p>
              <Title html={home.faq.heading} className="mt-3 lg:!text-[44px] [&_em]:!text-blue [&_em]:not-italic" />
              {home.faq.image && (
                <div className="relative mt-5 aspect-[652/322] w-full overflow-hidden">
                  <Image src={home.faq.image} alt={home.faq.imageAlt || "LeBene wig shades"} fill sizes="(max-width:1024px) 100vw, 50vw" className="object-cover" />
                </div>
              )}
            </div>
            <Faq items={home.faq.items} name="home-faq" />
          </div>
          {home.faq.ctaHeading && (
            <div className="container-wide mt-10">
              <div className="flex flex-wrap items-center justify-between gap-6 border border-[#cfcfcf] bg-white px-8 py-8 sm:px-10">
                <div>
                  <h2 className="font-serif text-[28px] text-ink sm:text-[36px]">{home.faq.ctaHeading}</h2>
                  {home.faq.ctaText && <p className="mt-3 text-[15px] text-ink-soft">{home.faq.ctaText}</p>}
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

      {/* CONTACT */}
      {S.contact && (
        <section className="grid lg:grid-cols-2">
          <div className="relative min-h-[360px] bg-[#3a3a3a]">
            <Image src={home.contact.image || "/after2.jpg"} alt={home.contact.imageAlt || ""} fill sizes="(max-width:1024px) 100vw, 50vw" className="object-cover object-top" />
            <div className="absolute inset-0 bg-black/40" />
          </div>
          <div className="bg-pink px-6 py-14 text-center sm:px-14">
            <p className="lb-eyebrow-light">{home.contact.eyebrow}</p>
            <Title html={home.contact.heading} className="mt-4 !text-[30px] !text-white sm:!text-[40px] [&_em]:!text-white" />
            <div className="mt-9 text-left">
              <ContactForm source="home" variant="pink" />
            </div>
            <SocialLinks
              socials={general.socials}
              className="mt-7 justify-center gap-3"
              itemClassName="grid h-10 w-10 place-items-center bg-black text-white transition hover:bg-blue"
            />
          </div>
        </section>
      )}

      {/* TESTIMONIALS */}
      {S.testimonials && home.testimonials.items?.length > 0 && (
        <section className="bg-[#f9fafb] py-16 lg:py-20">
          <div className="container-wide">
            <div className="text-center">
              <p className="lb-eyebrow-navy">{home.testimonials.eyebrow}</p>
              <Title italic html={home.testimonials.heading} className="mt-3 [&_em]:!text-blue" />
            </div>
            <div className="mt-10 px-2 sm:px-12">
              <Carousel itemClass="w-[88%] px-3 py-4 sm:w-1/2 lg:w-1/3" arrows="boxed" label="Client reviews">
                {home.testimonials.items.map((t, i) => (
                  <figure key={i} className="h-full border-b-2 border-blue bg-white px-7 py-8 shadow-[0_6px_24px_rgba(15,23,42,0.06)]">
                    <figcaption className="text-[17px] font-medium text-ink uppercase">{t.name}</figcaption>
                    <blockquote className="mt-2 text-[15px] leading-relaxed text-[#6b7280]">{t.text}</blockquote>
                  </figure>
                ))}
              </Carousel>
            </div>
          </div>
        </section>
      )}

      {/* BLOGS (optional, off by default) */}
      {S.blogs && blogs.items.length > 0 && (
        <section className="py-16 lg:py-20">
          <div className="container-x">
            <div className="text-center">
              <p className="lb-eyebrow">{home.blogs.eyebrow}</p>
              <Title italic html={home.blogs.heading} className="mt-3" />
            </div>
            <div className="mt-10 grid gap-8 md:grid-cols-3">
              {blogs.items.map((b) => (
                <article key={b._id} className="lb-card group">
                  <Link href={`/blog/${b.slug}`} className="relative block aspect-[16/10] overflow-hidden bg-cream">
                    {b.coverImage && (
                      <Image src={b.coverImage} alt={b.coverImageAlt || b.title} fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover transition duration-700 group-hover:scale-105" />
                    )}
                  </Link>
                  <div className="p-6">
                    <p className="text-xs font-semibold tracking-wider text-pink uppercase">
                      {b.category || "Blog"} · {formatDate(b.publishedAt)}
                    </p>
                    <h3 className="mt-2 font-serif text-xl leading-snug text-ink">
                      <Link href={`/blog/${b.slug}`} className="hover:text-pink">
                        {b.title}
                      </Link>
                    </h3>
                    <p className="mt-2 line-clamp-2 text-[15px] text-muted">{b.excerpt}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
