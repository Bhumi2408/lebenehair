import Link from "next/link";
import { getCategories, getProducts, getSettings } from "@/lib/data";
import ProductCard from "./ProductCard";
import Pagination from "./Pagination";
import { MobileFilters, PriceFilter, SortSelect } from "./ListingControls";

export function ListingSkeleton() {
  return (
    <div className="container-wide py-14">
      <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="animate-pulse rounded-2xl border border-[#eee] p-3">
            <div className="aspect-square rounded-xl bg-cream" />
            <div className="mx-auto mt-4 h-4 w-3/4 rounded bg-cream" />
            <div className="mx-auto mt-2 h-4 w-1/3 rounded bg-cream" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default async function ProductListing({ searchParams, basePath, category, intro }) {
  const sp = await searchParams;
  const params = {
    q: typeof sp.q === "string" ? sp.q.slice(0, 60) : "",
    sort: typeof sp.sort === "string" ? sp.sort : "",
    min: typeof sp.min === "string" ? sp.min : "",
    max: typeof sp.max === "string" ? sp.max : "",
  };
  const page = Math.max(Number(sp.page) || 1, 1);
  const shop = await getSettings("shop");
  const perPage = Math.min(Math.max(Number(shop.perPage) || 16, 4), 48);

  const [res, categories] = await Promise.all([
    getProducts({ ...params, category: category?.slug, page, limit: perPage }),
    getCategories(),
  ]);
  const from = res.total ? (page - 1) * perPage + 1 : 0;
  const to = Math.min(page * perPage, res.total);
  const topLevel = categories.filter((c) => !c.parent);
  const activeFilters = params.min || params.max;

  const pill = (active) =>
    `shrink-0 border px-4 py-2 text-[13px] font-medium transition ${
      active ? "border-blue bg-blue text-white" : "border-[#e3e3e3] bg-white text-ink-soft hover:border-pink hover:text-pink"
    }`;

  const filters = (
    <div className="space-y-8">
      <div>
        <h2 className="mb-4 font-serif text-lg text-ink">Categories</h2>
        <ul className="space-y-1">
          <li>
            <Link href="/shop" className={`block px-3 py-2 text-[15px] hover:text-pink ${!category ? "font-semibold text-pink" : ""}`}>
              All Products
            </Link>
          </li>
          {topLevel.map((c) => (
            <li key={c._id}>
              <Link
                href={`/product-category/${c.slug}`}
                className={`flex items-center justify-between px-3 py-2 text-[15px] hover:text-pink ${category?.slug === c.slug ? "font-semibold text-pink" : ""}`}
              >
                {c.name}
                <span className="text-xs text-muted">{c.count}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <h2 className="mb-4 font-serif text-lg text-ink">Filter by Price</h2>
        <PriceFilter basePath={basePath} params={params} />
      </div>
    </div>
  );

  return (
    <div className="bg-[#f9fafb]">
      <div className="container-wide py-12 lg:py-14">
        {intro}

        {shop.showCategoryBar !== false && topLevel.length > 0 && (
          <nav aria-label="Product categories" className="no-scrollbar -mx-4 mb-7 flex gap-2 overflow-x-auto px-4 sm:flex-wrap">
            <Link href="/shop" className={pill(!category)}>
              All
            </Link>
            {topLevel.map((c) => (
              <Link key={c._id} href={`/product-category/${c.slug}`} className={pill(category?.slug === c.slug)}>
                {c.name}
              </Link>
            ))}
          </nav>
        )}

        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <p className="text-[12px] font-medium tracking-wider text-ink-soft uppercase">
            {params.q && (
              <>
                Results for “<b className="text-ink normal-case">{params.q}</b>” ·{" "}
              </>
            )}
            {res.total ? `Showing ${from}–${to} of ${res.total} results` : "No products found"}
          </p>
          <div className="flex items-center gap-3">
            <MobileFilters always>{filters}</MobileFilters>
            {activeFilters && (
              <Link href={basePath} className="text-xs font-semibold text-pink underline">
                Clear filters
              </Link>
            )}
            <SortSelect basePath={basePath} params={params} value={params.sort} />
          </div>
        </div>

        {res.items.length ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-7">
            {res.items.map((p, i) => (
              <ProductCard key={p._id} product={p} priority={i < 4} />
            ))}
          </div>
        ) : (
          <div className="border border-dashed border-[#ddd] bg-white p-14 text-center">
            <p className="font-serif text-2xl text-ink">No products found</p>
            <p className="mt-2 text-muted">Try another search or browse all products.</p>
            <Link href="/shop" className="lb-btn-blue mt-6">
              View All Products
            </Link>
          </div>
        )}
        <Pagination page={page} pages={res.pages} basePath={basePath} params={params} />
      </div>
    </div>
  );
}
