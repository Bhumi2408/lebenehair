"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BarChart3,
  ExternalLink,
  FileText,
  FolderTree,
  Home,
  Images,
  Info,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageSquareQuote,
  Newspaper,
  Package,
  Search,
  Settings,
  ShoppingCart,
  Star,
  TicketPercent,
  Users,
  X,
} from "lucide-react";
import { ToastProvider } from "./Toast";

const NAV = [
  { group: "Overview", items: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true }] },
  {
    group: "Store",
    items: [
      { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
      { href: "/admin/products", label: "Products", icon: Package },
      { href: "/admin/categories", label: "Categories", icon: FolderTree },
      { href: "/admin/coupons", label: "Coupons", icon: TicketPercent },
      { href: "/admin/customers", label: "Customers", icon: Users },
      { href: "/admin/reviews", label: "Reviews", icon: Star },
    ],
  },
  {
    group: "Content",
    items: [
      { href: "/admin/homepage", label: "Homepage", icon: Home },
      { href: "/admin/about", label: "About Us", icon: Info },
      { href: "/admin/blogs", label: "Blog Posts", icon: Newspaper },
      { href: "/admin/pages", label: "Pages & Policies", icon: FileText },
      { href: "/admin/media", label: "Media Library", icon: Images },
    ],
  },
  {
    group: "Marketing",
    items: [
      { href: "/admin/seo", label: "SEO & Analytics", icon: Search },
      { href: "/admin/enquiries", label: "Enquiries", icon: MessageSquareQuote },
      { href: "/admin/subscribers", label: "Subscribers", icon: Mail },
    ],
  },
  { group: "System", items: [{ href: "/admin/settings", label: "Settings", icon: Settings }] },
];

export default function AdminShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [me, setMe] = useState(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => setMe(d.user))
      .catch(() => {});
  }, []);

  useEffect(() => {
    // close the mobile drawer whenever the route changes
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOpen(false);
  }, [pathname]);

  const isActive = (item) => (item.exact ? pathname === item.href : pathname?.startsWith(item.href));
  const current = NAV.flatMap((g) => g.items).find(isActive);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
  }

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 px-6 py-6">
        <span className="rounded-xl bg-white p-1.5">
          <Image src="/logo.png" alt="Lebene" width={375} height={262} className="h-9 w-auto" />
        </span>
        <span>
          <span className="block font-serif text-lg font-bold text-white">Lebene</span>
          <span className="text-[11px] font-semibold tracking-[0.2em] text-pink uppercase">Admin Studio</span>
        </span>
      </div>
      <nav className="flex-1 space-y-6 overflow-y-auto px-4 pb-6">
        {NAV.map((g) => (
          <div key={g.group}>
            <p className="mb-2 px-3 text-[10px] font-bold tracking-[0.2em] text-white/35 uppercase">{g.group}</p>
            <ul className="space-y-0.5">
              {g.items.map((item) => {
                const active = isActive(item);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                        active ? "bg-gradient-to-r from-pink to-pink-dark text-white shadow-lg shadow-pink/25" : "text-white/70 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      <item.icon className={`h-[18px] w-[18px] ${active ? "" : "text-white/50 group-hover:text-pink"}`} />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      <div className="m-4 rounded-2xl bg-white/5 p-4">
        <p className="text-xs text-white/50">Signed in as</p>
        <p className="truncate text-sm font-semibold text-white">{me?.name || "…"}</p>
        <p className="truncate text-xs text-white/50">{me?.email}</p>
        {me?.role && (
          <span className="mt-2 inline-block rounded-full bg-pink/20 px-2 py-0.5 text-[10px] font-bold tracking-wider text-pink uppercase">{me.role}</span>
        )}
        <button onClick={logout} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-white/10 py-2 text-xs font-semibold text-white hover:bg-pink">
          <LogOut className="h-3.5 w-3.5" /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <ToastProvider>
      <div className="min-h-screen bg-[#f5f7fb] font-sans text-slate-800">
        <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] bg-gradient-to-b from-navy-deep via-[#0d2546] to-navy-deep lg:block">{sidebar}</aside>
        {open && <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setOpen(false)} />}
        <aside
          className={`fixed inset-y-0 left-0 z-50 w-[264px] bg-navy-deep transition-transform lg:hidden ${open ? "translate-x-0" : "-translate-x-full"}`}
        >
          <button onClick={() => setOpen(false)} className="absolute top-5 right-4 text-white/70" aria-label="Close menu">
            <X className="h-5 w-5" />
          </button>
          {sidebar}
        </aside>

        <div className="lg:pl-[264px]">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200/70 bg-white/80 px-4 backdrop-blur sm:px-8">
            <div className="flex items-center gap-3">
              <button onClick={() => setOpen(true)} className="rounded-lg p-2 hover:bg-slate-100 lg:hidden" aria-label="Open menu">
                <Menu className="h-5 w-5" />
              </button>
              <span className="flex items-center gap-2 text-sm font-semibold text-slate-500">
                <BarChart3 className="h-4 w-4 text-pink" /> {current?.label || "Admin"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <a
                href="/"
                target="_blank"
                rel="noopener"
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:border-navy hover:text-navy"
              >
                <ExternalLink className="h-3.5 w-3.5" /> View Store
              </a>
              <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-navy to-pink text-sm font-bold text-white">
                {me?.name?.[0]?.toUpperCase() || "A"}
              </span>
            </div>
          </header>
          <main className="mx-auto max-w-[1400px] p-4 sm:p-8">{children}</main>
        </div>
      </div>
    </ToastProvider>
  );
}
