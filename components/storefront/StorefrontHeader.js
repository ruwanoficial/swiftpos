"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useStorefrontCart } from "@/lib/store/storefront-cart-store";
import { usePathname } from "next/navigation";

export default function StorefrontHeader({ shop, slug, categories, ts }) {
  const { getCount, openCart } = useStorefrontCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const count = getCount();

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  const navLinks = [
    { href: `/store/${slug}`,          label: "Home" },
    { href: `/store/${slug}/products`, label: "Shop" },
    ...(categories?.slice(0, 3).map((c) => ({ href: `/store/${slug}/category/${c.slug}`, label: c.name })) ?? []),
    ...(ts?.about?.enabled   ? [{ href: `/store/${slug}/about`,   label: "About" }]   : []),
    ...(ts?.contact?.enabled ? [{ href: `/store/${slug}/contact`, label: "Contact" }] : []),
  ];

  return (
    <>
      <header
        className={`sticky top-0 z-30 transition-all duration-300 ${
          scrolled ? "backdrop-blur-xl shadow-sm" : "bg-transparent"
        }`}
        style={{
          backgroundColor: scrolled ? "var(--sf-header-bg)" : "transparent",
          borderBottom: scrolled ? "1px solid var(--sf-border)" : "none",
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link href={`/store/${slug}`} className="flex items-center gap-3 shrink-0 group">
            {shop.logo_url ? (
              <img src={shop.logo_url} alt={shop.name} className="h-9 w-auto object-contain" />
            ) : (
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center text-base font-bold transition-transform group-hover:scale-105"
                style={{ backgroundColor: "var(--sf-primary)", color: "var(--sf-text-on-primary)" }}
              >
                {shop.name[0].toUpperCase()}
              </div>
            )}
            <span className="font-semibold text-lg tracking-tight" style={{ color: "var(--sf-text)" }}>
              {shop.name}
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className="px-4 py-2 rounded-xl text-sm font-medium transition-all"
                  style={{
                    color: active ? "var(--sf-primary)" : "var(--sf-text-muted)",
                    backgroundColor: active ? "var(--sf-primary-light)" : "transparent",
                  }}
                  onMouseEnter={(e) => {
                    if (!active) {
                      e.currentTarget.style.backgroundColor = "var(--sf-primary-subtle)";
                      e.currentTarget.style.color = "var(--sf-text)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!active) {
                      e.currentTarget.style.backgroundColor = "transparent";
                      e.currentTarget.style.color = "var(--sf-text-muted)";
                    }
                  }}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            {/* Search */}
            <Link
              href={`/store/${slug}/products`}
              className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl text-sm transition-colors"
              style={{ color: "var(--sf-text-muted)", backgroundColor: "var(--sf-bg-soft)" }}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <span className="hidden lg:block">Search</span>
            </Link>

            {/* Cart */}
            <button
              onClick={openCart}
              className="relative flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all hover:scale-105"
              style={{ backgroundColor: "var(--sf-primary)", color: "var(--sf-text-on-primary)" }}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              <span className="hidden sm:block">Cart</span>
              {count > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {count > 9 ? "9+" : count}
                </span>
              )}
            </button>

            {/* Mobile menu */}
            <button
              onClick={() => setMobileOpen(true)}
              className="md:hidden p-2 rounded-xl transition-colors"
              style={{ backgroundColor: "var(--sf-bg-soft)", color: "var(--sf-text)" }}
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile drawer */}
      {mobileOpen && (
        <>
          <div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <div
            className="fixed inset-y-0 right-0 z-50 w-72 flex flex-col shadow-2xl"
            style={{ backgroundColor: "var(--sf-bg-card)" }}
          >
            <div className="flex items-center justify-between p-5 border-b" style={{ borderColor: "var(--sf-border)" }}>
              <span className="font-semibold" style={{ color: "var(--sf-text)" }}>{shop.name}</span>
              <button onClick={() => setMobileOpen(false)} style={{ color: "var(--sf-text-muted)" }}>
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <nav className="flex-1 p-4 flex flex-col gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="px-4 py-3 rounded-xl text-sm font-medium transition-colors"
                  style={{ color: "var(--sf-text)" }}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
        </>
      )}
    </>
  );
}
