import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Calendar, Clock, User } from "lucide-react";
import PageBanner from "@/components/site/PageBanner";
import BlogSidebar from "@/components/site/BlogSidebar";
import { getBlogBySlug, getBlogs, getSettings } from "@/lib/data";
import { absUrl, buildMetadata, getSiteUrl, jsonLd } from "@/lib/seo";
import { formatDate, readingTime, sanitizeHtml, stripHtml, truncate } from "@/lib/utils";

export async function generateStaticParams() {
  const res = await getBlogs({ limit: 100 });
  return res.items.length ? res.items.map((b) => ({ slug: b.slug })) : [{ slug: "__none__" }];
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const b = await getBlogBySlug(slug);
  if (!b) return { title: "Article not found", robots: { index: false } };
  const m = await buildMetadata({
    seo: b.seo || {},
    fallbackTitle: b.title,
    fallbackDescription: b.excerpt || truncate(stripHtml(b.content), 160),
    path: `/blog/${b.slug}`,
    image: b.coverImage,
    type: "article",
  });
  m.openGraph = { ...m.openGraph, type: "article", publishedTime: b.publishedAt, modifiedTime: b.updatedAt };
  return m;
}

async function BlogContent({ params }) {
  const { slug } = await params;
  const post = await getBlogBySlug(slug);
  if (!post) notFound();
  const [general, siteUrl] = await Promise.all([getSettings("general"), getSiteUrl()]);
  const ld = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    image: post.coverImage ? [absUrl(siteUrl, post.coverImage)] : undefined,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    author: { "@type": "Person", name: post.author },
    publisher: { "@type": "Organization", name: general.siteName, logo: { "@type": "ImageObject", url: absUrl(siteUrl, general.logo) } },
    mainEntityOfPage: absUrl(siteUrl, `/blog/${post.slug}`),
    keywords: post.tags?.join(", "),
  };

  return (
    <>
      <PageBanner title={post.title} image={post.coverImage} alt={post.coverImageAlt} crumbs={[{ label: "Blog", href: "/blog" }, { label: truncate(post.title, 40) }]} />
      <div className="container-x grid gap-14 py-14 lg:grid-cols-[1fr_320px]">
        <article>
          <div className="flex flex-wrap items-center gap-5 text-sm text-muted">
            <span className="flex items-center gap-1.5">
              <User className="h-4 w-4 text-pink" /> {post.author}
            </span>
            <span className="flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-pink" /> {formatDate(post.publishedAt)}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-pink" /> {readingTime(post.content)} min read
            </span>
            {post.category && (
              <Link href={`/blog?category=${encodeURIComponent(post.category)}`} className="rounded-full bg-pink-soft px-3 py-1 font-semibold text-pink">
                {post.category}
              </Link>
            )}
          </div>
          {post.coverImage && (
            <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-3xl bg-cream">
              <Image src={post.coverImage} alt={post.coverImageAlt || post.title} fill priority sizes="(max-width:1024px) 100vw, 800px" className="object-cover" />
            </div>
          )}
          <div className="prose-content mt-10" dangerouslySetInnerHTML={{ __html: sanitizeHtml(post.content) }} />
          {post.tags?.length > 0 && (
            <div className="mt-10 flex flex-wrap gap-2 border-t border-line pt-6">
              {post.tags.map((t) => (
                <span key={t} className="rounded-full bg-cream px-4 py-1.5 text-sm text-muted">
                  #{t}
                </span>
              ))}
            </div>
          )}
        </article>
        <BlogSidebar currentSlug={post.slug} />
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />
    </>
  );
}

export default function BlogPostPage({ params }) {
  return (
    <Suspense fallback={<div className="min-h-[60vh] animate-pulse bg-cream" />}>
      <BlogContent params={params} />
    </Suspense>
  );
}
