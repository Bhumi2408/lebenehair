import { Suspense } from "react";
import { notFound } from "next/navigation";
import PageBanner from "@/components/site/PageBanner";
import { getCustomPageSlugs, getPage } from "@/lib/data";
import { buildMetadata } from "@/lib/seo";
import { sanitizeHtml, stripHtml, truncate } from "@/lib/utils";

// Custom CMS pages managed from Admin → Pages (Terms, Privacy, Shipping, any new page…)
export async function generateStaticParams() {
  const slugs = await getCustomPageSlugs();
  return slugs.length ? slugs.map((slug) => ({ slug })) : [{ slug: "__none__" }];
}

async function loadPage(slug) {
  const page = await getPage(slug);
  if (!page || page.type !== "custom" || page.status === "draft") return null;
  return page;
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const page = await loadPage(slug);
  if (!page) return { title: "Page not found", robots: { index: false } };
  return buildMetadata({
    seo: page.seo || {},
    fallbackTitle: page.title,
    fallbackDescription: truncate(stripHtml(page.content), 160),
    path: `/${page.slug}`,
  });
}

async function CmsContent({ params }) {
  const { slug } = await params;
  const page = await loadPage(slug);
  if (!page) notFound();
  return (
    <>
      <PageBanner title={page.title} crumbs={[{ label: page.title }]} />
      <div className="container-x max-w-4xl py-14">
        <div className="prose-content" dangerouslySetInnerHTML={{ __html: sanitizeHtml(page.content || "") }} />
      </div>
    </>
  );
}

export default function CmsPage({ params }) {
  return (
    <Suspense fallback={<div className="min-h-[60vh] animate-pulse bg-cream" />}>
      <CmsContent params={params} />
    </Suspense>
  );
}
