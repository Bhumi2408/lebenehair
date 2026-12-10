import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import ProductGallery from "@/components/site/ProductGallery";
import BuyBox from "@/components/site/BuyBox";
import ReviewForm from "@/components/site/ReviewForm";
import ProductCard from "@/components/site/ProductCard";
import Stars from "@/components/site/Stars";
import DetailTabs from "@/components/site/DetailTabs";
import Faq from "@/components/site/Faq";
import Carousel from "@/components/site/Carousel";
import { getProductBySlug, getProductReviews, getProducts, getRelatedProducts, getSettings } from "@/lib/data";
import { absUrl, buildMetadata, getSiteUrl, jsonLd } from "@/lib/seo";
import { formatDate, priceRange, sanitizeHtml, sellingPrice, stripHtml, truncate } from "@/lib/utils";

export async function generateStaticParams() {
  const res = await getProducts({ limit: 100, sort: "popularity" });
  return res.items.length ? res.items.map((p) => ({ slug: p.slug })) : [{ slug: "__none__" }];
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = await getProductBySlug(slug);
  if (!p) return { title: "Product not found", robots: { index: false } };
  return buildMetadata({
    seo: p.seo || {},
    fallbackTitle: p.name,
    fallbackDescription: p.shortDescription || truncate(stripHtml(p.description), 160),
    path: `/product/${p.slug}`,
    image: p.images?.[0]?.url,
    extra: {
      other: {
        "product:price:amount": String(priceRange(p).min),
        "product:price:currency": "INR",
      },
    },
  });
}

function ProductSkeleton() {
  return (
    <div className="container-x grid animate-pulse gap-12 py-12 lg:grid-cols-2">
      <div className="aspect-square rounded-3xl bg-cream" />
      <div className="space-y-4">
        <div className="h-4 w-32 rounded bg-cream" />
        <div className="h-10 w-3/4 rounded bg-cream" />
        <div className="h-8 w-40 rounded bg-cream" />
        <div className="h-24 rounded bg-cream" />
      </div>
    </div>
  );
}

async function ProductContent({ params }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const [reviews, related, shipping, payment, general, siteUrl] = await Promise.all([
    getProductReviews(product._id),
    getRelatedProducts(product, 8),
    getSettings("shipping"),
    getSettings("payment"),
    getSettings("general"),
    getSiteUrl(),
  ]);

  const range = priceRange(product);
  const url = absUrl(siteUrl, `/product/${product.slug}`);
  const inStock = !product.trackStock || (product.variants?.length ? product.variants.some((v) => v.stock > 0) : product.stock > 0);

  const productLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: (product.images || []).map((i) => absUrl(siteUrl, i.url)),
    description: stripHtml(product.shortDescription || product.description || ""),
    sku: product.sku || product._id,
    brand: { "@type": "Brand", name: general.siteName },
    category: product.category?.name,
    offers:
      product.variants?.length > 1
        ? {
            "@type": "AggregateOffer",
            priceCurrency: "INR",
            lowPrice: range.min,
            highPrice: range.max,
            offerCount: product.variants.length,
            availability: inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
            url,
          }
        : {
            "@type": "Offer",
            priceCurrency: "INR",
            price: product.variants?.length ? range.min : sellingPrice(product),
            availability: inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
            itemCondition: "https://schema.org/NewCondition",
            url,
            seller: { "@type": "Organization", name: general.siteName },
          },
    ...(product.ratingCount > 0
      ? {
          aggregateRating: { "@type": "AggregateRating", ratingValue: product.ratingAvg, reviewCount: product.ratingCount },
          review: reviews.slice(0, 5).map((r) => ({
            "@type": "Review",
            author: { "@type": "Person", name: r.name },
            reviewRating: { "@type": "Rating", ratingValue: r.rating },
            reviewBody: r.comment,
            datePublished: r.createdAt?.slice(0, 10),
          })),
        }
      : {}),
  };
  const crumbs = [
    { name: "Home", item: siteUrl },
    { name: "Shop", item: absUrl(siteUrl, "/shop") },
    ...(product.category ? [{ name: product.category.name, item: absUrl(siteUrl, `/product-category/${product.category.slug}`) }] : []),
    { name: product.name, item: url },
  ];
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: c.item })),
  };
  const faqLd = product.faqs?.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: product.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      }
    : null;

  const specRows = [
    ...(product.specs || []),
    ...(product.variants?.length ? [{ name: product.optionName || "Options", value: product.variants.map((v) => v.label).join(", ") }] : []),
  ];

  const tabs = [
    {
      key: "description",
      label: "Description",
      content: (
        <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr]">
          <div
            className="prose-content"
            dangerouslySetInnerHTML={{ __html: sanitizeHtml(product.description || `<p>${product.shortDescription || ""}</p>`) }}
          />
          {product.faqs?.length > 0 && (
            <div>
              <h2 className="font-serif text-2xl text-ink">Frequently Asked Questions</h2>
              <div className="mt-4">
                <Faq items={product.faqs} name="product-faq" />
              </div>
            </div>
          )}
        </div>
      ),
    },
    ...(specRows.length
      ? [
          {
            key: "additional-information",
            label: "Additional Information",
            content: (
              <table className="w-full max-w-3xl border border-[#e8e8e8] text-[15px]">
                <tbody>
                  {specRows.map((s, i) => (
                    <tr key={i} className="border-b border-[#e8e8e8] last:border-0">
                      <th className="w-1/3 bg-[#f9fafb] px-5 py-3.5 text-left font-semibold text-ink">{s.name}</th>
                      <td className="px-5 py-3.5 text-ink-soft">{s.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ),
          },
        ]
      : []),
    {
      key: "reviews",
      label: `Reviews (${product.ratingCount || 0})`,
      content: (
        <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr]">
          <div>
            {product.ratingCount > 0 && (
              <div className="mb-6 flex items-center gap-5 border border-[#e8e8e8] bg-white p-5">
                <span className="font-serif text-5xl text-ink">{Number(product.ratingAvg).toFixed(1)}</span>
                <span>
                  <Stars value={product.ratingAvg} />
                  <span className="mt-1 block text-sm text-muted">Based on {product.ratingCount} review(s)</span>
                </span>
              </div>
            )}
            {reviews.length === 0 ? (
              <p className="text-muted">There are no reviews yet. Be the first to review “{product.name}”.</p>
            ) : (
              <ul className="space-y-4">
                {reviews.map((r) => (
                  <li key={r._id} className="border-b-2 border-blue bg-white p-5 shadow-[0_6px_24px_rgba(15,23,42,0.05)]">
                    <div className="flex items-center justify-between gap-3">
                      <b className="font-medium text-ink uppercase">{r.name}</b>
                      <span className="text-xs text-muted">{formatDate(r.createdAt)}</span>
                    </div>
                    <Stars value={r.rating} size="h-3.5 w-3.5" className="mt-1" />
                    {r.comment && <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">{r.comment}</p>}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <ReviewForm productId={product._id} />
        </div>
      ),
    },
  ];

  return (
    <>
      <div className="border-b border-[#eee] bg-[#f9fafb]">
        <nav aria-label="Breadcrumb" className="container-x flex flex-wrap items-center gap-1.5 py-4 text-sm text-muted">
          <Link href="/" className="hover:text-pink">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link href="/shop" className="hover:text-pink">
            Shop
          </Link>
          {product.category && (
            <>
              <ChevronRight className="h-3.5 w-3.5" />
              <Link href={`/product-category/${product.category.slug}`} className="hover:text-pink">
                {product.category.name}
              </Link>
            </>
          )}
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="line-clamp-1 text-ink">{product.name}</span>
        </nav>
      </div>

      <section className="container-x grid gap-10 py-10 lg:grid-cols-2 lg:gap-16 lg:py-14">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <ProductGallery images={product.images} name={product.name} />
        </div>
        <div>
          {product.category && (
            <Link href={`/product-category/${product.category.slug}`} className="lb-eyebrow !text-[13px]">
              {product.category.name}
            </Link>
          )}
          <h1 className="mt-3 font-serif text-[32px] leading-tight text-ink sm:text-[40px]">{product.name}</h1>
          <div className="mt-3 flex items-center gap-2 text-sm text-muted">
            <Stars value={product.ratingAvg} />
            <a href="#reviews" className="hover:text-pink">
              {product.ratingCount ? `${product.ratingAvg} (${product.ratingCount} reviews)` : "Be the first to review"}
            </a>
          </div>
          {product.shortDescription && <p className="mt-5 text-[16px] leading-[1.9] text-ink-soft">{product.shortDescription}</p>}
          <div className="mt-6 border-t border-[#eee] pt-6">
            <BuyBox product={product} shipping={shipping} codEnabled={payment.codEnabled} />
          </div>
          <div className="mt-6 space-y-1.5 text-sm text-muted">
            {product.sku && (
              <p>
                <b className="font-semibold text-ink">SKU:</b> {product.sku}
              </p>
            )}
            {product.categories?.length > 0 && (
              <p>
                <b className="font-semibold text-ink">Categories:</b>{" "}
                {product.categories.map((c, i) => (
                  <span key={c._id}>
                    {i > 0 && ", "}
                    <Link href={`/product-category/${c.slug}`} className="hover:text-pink">
                      {c.name}
                    </Link>
                  </span>
                ))}
              </p>
            )}
            {product.tags?.length > 0 && (
              <p>
                <b className="font-semibold text-ink">Tags:</b> {product.tags.join(", ")}
              </p>
            )}
          </div>
        </div>
      </section>

      <section id="reviews" className="scroll-mt-28 bg-[#f9fafb] py-12 lg:py-16">
        <div className="container-x">
          <DetailTabs tabs={tabs} />
        </div>
      </section>

      {related.length > 0 && (
        <section className="py-14 lg:py-20">
          <div className="container-x">
            <div className="text-center">
              <p className="lb-eyebrow">You May Also Like</p>
              <h2 className="lb-title mt-3 italic">
                Related <em>Products</em>
              </h2>
            </div>
            <div className="mt-10">
              <Carousel itemClass="w-1/2 px-1.5 sm:w-1/3 sm:px-2 lg:w-1/4" label="Related products">
                {related.map((p) => (
                  <ProductCard key={p._id} product={p} />
                ))}
              </Carousel>
            </div>
          </div>
        </section>
      )}

      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(productLd)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(breadcrumbLd)} />
      {faqLd && <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(faqLd)} />}
      {product.seo?.schema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: product.seo.schema.replace(/</g, "\\u003c") }} />}
    </>
  );
}

export default function ProductPage({ params }) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductContent params={params} />
    </Suspense>
  );
}
