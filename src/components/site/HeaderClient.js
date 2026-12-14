"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { ChevronDown, Heart, Mail, Menu, Phone, Search, ShoppingBag, User, X } from "lucide-react";
import { useStore } from "./StoreProvider";
import SocialLinks from "./SocialIcons";
import SearchModal from "./SearchModal";
import { formatPrice } from "@/lib/utils";

/**
 * usePathname() is request data on dynamic routes (/product/[slug], /blog/[slug]…). With
 * Cache Components it must sit inside <Suspense>, otherwise pages rendered after the build
 * (a new blog post, a product page regenerated after an admin edit) fail with a 500.
 * The fallback is the same header without the "active link" highlight.
 */
export default function HeaderClient(props) {
  return (
    <Suspense fallback={<HeaderView {...props} pathname="" />}>
      <HeaderWithPath {...props} />
    </Suspense>
  );
}

function HeaderWithPath(props) {
  const pathname = usePathname();
  return <HeaderView {...props} pathname={pathname || ""} />;
}

function HeaderView({ general, categories, pathname }) {
  const { count, subtotal, setCartOpen, wishlist, ready } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [shopOpenMobile, setShopOpenMobile] = useState(false);
  const isActive = (href) =>
    Boolean(pathname) && (href === "/" ? pathname === "/" : pathname.startsWith(href) || (href === "/shop" && pathname.startsWith("/product")));

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
  }, [mobileOpen]);

  const nav = [
    { label: "Home", href: "/" },
    { label: "About Us", href: "/about-us" },
    { label: "Shop", href: "/shop", children: categories },
    { label: "Blog", href: "/blog" },
    { label: "Contact Us", href: "/contact-us" },
  ];

  const close = () => setMobileOpen(false);

  return (
    <>
      {/* Top bar */}
      <div className="hidden bg-pink text-[13px] font-medium text-white md:block">
        <div className="container-x flex h-10 items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <a href={`tel:${general.phone}`} className="flex items-center gap-2 transition hover:opacity-80">
              <Phone className="h-3.5 w-3.5" /> {general.phoneDisplay}
            </a>
            <a href={`mailto:${general.email}`} className="flex items-center gap-2 transition hover:opacity-80">
              <Mail className="h-3.5 w-3.5" /> {general.email}
            </a>
          </div>
          {general.showAnnouncement && general.announcement ? (
            <p className="hidden truncate font-medium lg:block">{general.announcement}</p>
          ) : null}
          <SocialLinks socials={general.socials} itemClassName="transition hover:opacity-80" className="gap-4" />
        </div>
      </div>
      {general.showAnnouncement && general.announcement ? (
        <div className="bg-pink px-4 py-2 text-center text-xs font-medium text-white md:hidden">
          {general.announcement}
        </div>
      ) : null}

      {/* Main header */}
      <header
        className={`sticky top-0 z-40 border-b bg-white/95 backdrop-blur transition-shadow ${
          scrolled ? "border-transparent shadow-[0_8px_30px_rgba(0,0,0,0.06)]" : "border-line"
        }`}
      >
        <div className="container-x flex h-[78px] items-center justify-between gap-4 lg:h-[92px]">
          <button
            className="-ml-2 rounded-full p-2 text-ink lg:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="h-6 w-6" />
          </button>

          <Link href="/" className="shrink-0" aria-label={`${general.siteName} home`}>
            <Image
              src={general.logo || "/logo.png"}
              alt={general.logoAlt || general.siteName}
              width={375}
              height={262}
              priority
              className="h-[58px] w-auto lg:h-[72px]"
            />
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
            {nav.map((item) =>
              item.children ? (
                <div key={item.label} className="group relative">
                  <Link
                    href={item.href}
                    className={`flex items-center gap-1 px-3 py-2 text-[15px] font-medium transition hover:text-pink ${isActive(item.href) ? "text-pink" : "text-blue"}`}
                  >
                    {item.label} <ChevronDown className="h-4 w-4 transition group-hover:rotate-180" />
                  </Link>
                  <div className="invisible absolute top-full left-1/2 z-50 w-[560px] -translate-x-1/2 translate-y-2 pt-3 opacity-0 transition-all duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                    <div className="grid grid-cols-2 gap-1 rounded-2xl border border-line bg-white p-3 shadow-2xl">
                      {item.children.map((c) => (
                        <Link
                          key={c.slug}
                          href={`/product-category/${c.slug}`}
                          className="flex items-center gap-3 rounded-xl p-2.5 transition hover:bg-pink-soft"
                        >
                          <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-cream">
                            {c.image ? <Image src={c.image} alt={c.imageAlt || ""} fill sizes="48px" className="object-cover" /> : null}
                          </span>
                          <span>
                            <span className="block text-[15px] font-semibold text-ink">{c.name}</span>
                            <span className="text-xs text-muted">{c.count} products</span>
                          </span>
                        </Link>
                      ))}
                      <Link
                        href="/shop"
                        className="col-span-2 mt-1 rounded-xl bg-navy px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-pink"
                      >
                        View all products →
                      </Link>
                    </div>
                  </div>
                </div>
              ) : (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`px-3 py-2 text-[15px] font-medium transition hover:text-pink ${isActive(item.href) ? "text-pink" : "text-blue"}`}
                >
                  {item.label}
                </Link>
              )
            )}
          </nav>

          <div className="flex items-center gap-1 sm:gap-2">
            <button
              onClick={() => setSearchOpen(true)}
              className="rounded-full p-2.5 text-pink transition hover:bg-pink-soft"
              aria-label="Search"
            >
              <Search className="h-5 w-5" />
            </button>
            <Link
              href="/account"
              className="hidden rounded-full p-2.5 text-pink transition hover:bg-pink-soft sm:inline-flex"
              aria-label="My account"
            >
              <User className="h-5 w-5" />
            </Link>
            <Link
              href="/wishlist"
              className="relative hidden rounded-full p-2.5 text-pink transition hover:bg-pink-soft sm:inline-flex"
              aria-label="Wishlist"
            >
              <Heart className="h-5 w-5" />
              {ready && wishlist.length > 0 && (
                <span className="absolute top-0.5 right-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-pink px-1 text-[10px] font-bold text-white">
                  {wishlist.length}
                </span>
              )}
            </Link>
            <button
              onClick={() => setCartOpen(true)}
              className="flex items-center gap-2 rounded-full p-2.5 text-pink transition hover:bg-pink-soft"
              aria-label="Open cart"
            >
              <span className="relative">
                <ShoppingBag className="h-5 w-5" />
                <span className="absolute -top-2 -right-2 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-blue px-1 text-[10px] font-bold text-white">
                  {ready ? count : 0}
                </span>
              </span>
              <span className="hidden text-sm font-semibold sm:inline">{formatPrice(ready ? subtotal : 0)}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile drawer */}
      <div
        className={`fixed inset-0 z-50 bg-black/50 transition-opacity lg:hidden ${
          mobileOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={close}
      />
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[86%] max-w-sm flex-col bg-white shadow-2xl transition-transform duration-300 lg:hidden ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-hidden={!mobileOpen}
      >
        <div className="flex items-center justify-between border-b border-line p-4">
          <Image src={general.logo || "/logo.png"} alt={general.logoAlt || general.siteName} width={120} height={84} className="h-12 w-auto" />
          <button onClick={close} className="rounded-full p-2 hover:bg-cream" aria-label="Close menu">
            <X className="h-5 w-5" />
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto p-4">
          {nav.map((item) =>
            item.children ? (
              <div key={item.label} className="border-b border-line">
                <button
                  className="flex w-full items-center justify-between py-3.5 text-left text-[16px] font-semibold text-ink"
                  onClick={() => setShopOpenMobile((v) => !v)}
                >
                  {item.label}
                  <ChevronDown className={`h-4 w-4 transition ${shopOpenMobile ? "rotate-180" : ""}`} />
                </button>
                {shopOpenMobile && (
                  <div className="pb-3 pl-3">
                    <Link href="/shop" onClick={close} className="block py-2 text-[15px] text-muted hover:text-pink">
                      All Products
                    </Link>
                    {item.children.map((c) => (
                      <Link
                        key={c.slug}
                        href={`/product-category/${c.slug}`}
                        onClick={close}
                        className="block py-2 text-[15px] text-muted hover:text-pink"
                      >
                        {c.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <Link
                key={item.label}
                href={item.href}
                onClick={close}
                className="block border-b border-line py-3.5 text-[16px] font-semibold text-ink hover:text-pink"
              >
                {item.label}
              </Link>
            )
          )}
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Link href="/account" onClick={close} className="btn-outline !px-4 !py-2.5 text-sm">
              <User className="h-4 w-4" /> Account
            </Link>
            <Link href="/wishlist" onClick={close} className="btn-outline !px-4 !py-2.5 text-sm">
              <Heart className="h-4 w-4" /> Wishlist
            </Link>
            <Link href="/track-order" onClick={close} className="btn-primary col-span-2 !py-2.5 text-sm">
              Track Order
            </Link>
          </div>
        </nav>
        <div className="space-y-2 border-t border-line p-4 text-sm text-muted">
          <a href={`tel:${general.phone}`} className="flex items-center gap-2">
            <Phone className="h-4 w-4 text-pink" /> {general.phoneDisplay}
          </a>
          <a href={`mailto:${general.email}`} className="flex items-center gap-2">
            <Mail className="h-4 w-4 text-pink" /> {general.email}
          </a>
          <SocialLinks
            socials={general.socials}
            className="gap-2 pt-2"
            itemClassName="grid h-9 w-9 place-items-center rounded-full bg-cream text-ink hover:bg-pink hover:text-white"
          />
        </div>
      </aside>

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
