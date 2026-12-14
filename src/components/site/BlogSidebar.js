import Image from "next/image";
import Link from "next/link";
import ProductCard from "./ProductCard";
import { getBlogs, getProducts } from "@/lib/data";
import { formatDate } from "@/lib/utils";

export default async function BlogSidebar({ currentSlug }) {
  const [recent, products] = await Promise.all([getBlogs({ limit: 4 }), getProducts({ flag: "trending", limit: 2 })]);
  return (
    <aside className="space-y-10">
      <div>
        <h2 className="text-xl font-bold text-ink">Recent Posts</h2>
        <ul className="mt-5 space-y-4">
          {recent.items
            .filter((r) => r.slug !== currentSlug)
            .slice(0, 3)
            .map((r) => (
              <li key={r._id}>
                <Link href={`/blog/${r.slug}`} className="group flex gap-3">
                  <span className="relative h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-cream">
                    {r.coverImage && <Image src={r.coverImage} alt={r.coverImageAlt || ""} fill sizes="80px" className="object-cover" />}
                  </span>
                  <span>
                    <span className="line-clamp-2 text-sm font-semibold text-ink group-hover:text-pink">{r.title}</span>
                    <span className="text-xs text-muted">{formatDate(r.publishedAt)}</span>
                  </span>
                </Link>
              </li>
            ))}
        </ul>
      </div>
      {products.items.length > 0 && (
        <div>
          <h2 className="text-xl font-bold text-ink">Trending Now</h2>
          <div className="mt-5 grid gap-8">
            {products.items.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}
