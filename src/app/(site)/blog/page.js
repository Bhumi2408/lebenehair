import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import PageBanner from "@/components/site/PageBanner";
import Pagination from "@/components/site/Pagination";
import { ListingSkeleton } from "@/components/site/ProductListing";
import { getBlogCategories, getBlogs } from "@/lib/data";
import { systemPageMetadata } from "@/lib/seo";
import { formatDate } from "@/lib/utils";

export async function generateMetadata() {
  return systemPageMetadata("blog", "/blog");
}

async function BlogList({ searchParams }) {
  const sp = await searchParams;
  const page = Math.max(Number(sp.page) || 1, 1);
  const category = typeof sp.category === "string" ? sp.category : "";
  const [res, cats] = await Promise.all([getBlogs({ page, limit: 9, category }), getBlogCategories()]);

  return (
    <div className="container-x py-14">
      {cats.length > 0 && (
        <div className="mb-10 flex flex-wrap justify-center gap-2">
          <Link href="/blog" className={`rounded-full px-5 py-2 text-sm font-semibold ${!category ? "bg-navy text-white" : "bg-cream hover:text-pink"}`}>
            All
          </Link>
          {cats.map((c) => (
            <Link
              key={c}
              href={`/blog?category=${encodeURIComponent(c)}`}
              className={`rounded-full px-5 py-2 text-sm font-semibold ${category === c ? "bg-navy text-white" : "bg-cream hover:text-pink"}`}
            >
              {c}
            </Link>
          ))}
        </div>
      )}
      {res.items.length === 0 ? (
        <p className="py-16 text-center text-lg text-muted">No articles published yet. Check back soon!</p>
      ) : (
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-3">
          {res.items.map((b, i) => (
            <article key={b._id} className="group flex flex-col">
              <Link href={`/blog/${b.slug}`} className="relative block aspect-[16/10] overflow-hidden rounded-3xl bg-cream">
                {b.coverImage && (
                  <Image
                    src={b.coverImage}
                    alt={b.coverImageAlt || b.title}
                    fill
                    priority={i < 3}
                    sizes="(max-width:768px) 100vw, 33vw"
                    className="object-cover transition duration-700 group-hover:scale-105"
                  />
                )}
              </Link>
              <p className="mt-5 text-xs font-semibold tracking-wider text-pink uppercase">
                {b.category || "Blog"} · <time dateTime={b.publishedAt}>{formatDate(b.publishedAt)}</time>
              </p>
              <h2 className="mt-2 text-xl leading-snug font-bold text-ink">
                <Link href={`/blog/${b.slug}`} className="hover:text-pink">
                  {b.title}
                </Link>
              </h2>
              <p className="mt-2 line-clamp-3 text-muted">{b.excerpt}</p>
              <Link href={`/blog/${b.slug}`} className="mt-4 text-sm font-bold text-navy hover:text-pink">
                Read More →
              </Link>
            </article>
          ))}
        </div>
      )}
      <Pagination page={page} pages={res.pages} basePath="/blog" params={{ category }} />
    </div>
  );
}

export default function BlogPage({ searchParams }) {
  return (
    <>
      <PageBanner title="Blog" subtitle="Hair care tips, styling guides and the latest trends." crumbs={[{ label: "Blog" }]} image="/dddddd.jpg" />
      <Suspense fallback={<ListingSkeleton />}>
        <BlogList searchParams={searchParams} />
      </Suspense>
    </>
  );
}
