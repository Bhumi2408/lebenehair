import { Suspense } from "react";
import { notFound } from "next/navigation";
import PageBanner from "@/components/site/PageBanner";
import ProductListing, { ListingSkeleton } from "@/components/site/ProductListing";
import { getCategories, getCategoryBySlug } from "@/lib/data";
import { buildMetadata } from "@/lib/seo";
import { sanitizeHtml, stripHtml } from "@/lib/utils";

export async function generateStaticParams() {
  const cats = await getCategories();
  return cats.length ? cats.map((c) => ({ slug: c.slug })) : [{ slug: "__none__" }];
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const cat = await getCategoryBySlug(slug);
  if (!cat) return { title: "Category not found", robots: { index: false } };
  return buildMetadata({
    seo: cat.seo || {},
    fallbackTitle: `${cat.name} – Buy ${cat.name} Online in India`,
    fallbackDescription:
      stripHtml(cat.description) || `Shop ${cat.name} online at LeBene. Natural-looking, lightweight & affordable. Fast delivery across India.`,
    path: `/product-category/${cat.slug}`,
    image: cat.image,
  });
}

async function CategoryContent({ params, searchParams }) {
  const { slug } = await params;
  const cat = await getCategoryBySlug(slug);
  if (!cat) notFound();
  return (
    <>
      <PageBanner
        variant="center"
        title={cat.name}
        image={cat.banner}
        alt={cat.bannerAlt}
        crumbs={[{ label: "Shop", href: "/shop" }, { label: cat.name }]}
      />
      <Suspense fallback={<ListingSkeleton />}>
        <ProductListing
          searchParams={searchParams}
          basePath={`/product-category/${cat.slug}`}
          category={cat}
          intro={
            cat.description ? (
              <div
                className="prose-content mb-8 max-w-4xl"
                dangerouslySetInnerHTML={{ __html: sanitizeHtml(/<[a-z]/i.test(cat.description) ? cat.description : `<p>${cat.description}</p>`) }}
              />
            ) : null
          }
        />
      </Suspense>
    </>
  );
}

export default function CategoryPage({ params, searchParams }) {
  return (
    <Suspense fallback={<ListingSkeleton />}>
      <CategoryContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
