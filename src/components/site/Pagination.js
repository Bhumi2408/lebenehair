import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

/** Server-rendered, crawlable pagination. */
export default function Pagination({ page, pages, basePath, params = {} }) {
  if (pages <= 1) return null;
  const href = (p) => {
    const sp = new URLSearchParams(Object.entries(params).filter(([, v]) => v));
    if (p > 1) sp.set("page", String(p));
    else sp.delete("page");
    const s = sp.toString();
    return s ? `${basePath}?${s}` : basePath;
  };
  const nums = [];
  for (let i = 1; i <= pages; i++) {
    if (i === 1 || i === pages || Math.abs(i - page) <= 1) nums.push(i);
    else if (nums[nums.length - 1] !== "…") nums.push("…");
  }
  const cls = "grid h-11 min-w-11 place-items-center rounded-full px-3 text-sm font-semibold transition";
  return (
    <nav className="mt-14 flex items-center justify-center gap-2" aria-label="Pagination">
      {page > 1 && (
        <Link href={href(page - 1)} rel="prev" className={`${cls} border border-line hover:border-pink hover:text-pink`} aria-label="Previous page">
          <ChevronLeft className="h-4 w-4" />
        </Link>
      )}
      {nums.map((n, i) =>
        n === "…" ? (
          <span key={`e${i}`} className="px-1 text-muted">
            …
          </span>
        ) : (
          <Link
            key={n}
            href={href(n)}
            aria-current={n === page ? "page" : undefined}
            className={`${cls} ${n === page ? "bg-navy text-white" : "border border-line hover:border-pink hover:text-pink"}`}
          >
            {n}
          </Link>
        )
      )}
      {page < pages && (
        <Link href={href(page + 1)} rel="next" className={`${cls} border border-line hover:border-pink hover:text-pink`} aria-label="Next page">
          <ChevronRight className="h-4 w-4" />
        </Link>
      )}
    </nav>
  );
}
