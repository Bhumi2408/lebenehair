import Link from "next/link";

export const metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <section className="container-x flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <p className="font-serif text-[120px] leading-none font-bold text-pink/20 sm:text-[180px]">404</p>
      <h1 className="-mt-6 font-serif text-3xl font-bold text-ink sm:text-4xl">Oops! This page took a bad hair day.</h1>
      <p className="mt-4 max-w-md text-muted">The page you are looking for doesn&apos;t exist or has been moved.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn-primary">
          Back to Home
        </Link>
        <Link href="/shop" className="btn-outline">
          Browse Shop
        </Link>
      </div>
    </section>
  );
}
