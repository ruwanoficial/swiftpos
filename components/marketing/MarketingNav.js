"use client";
import { useState, useEffect } from "react";
import Link from "next/link";

export default function MarketingNav({ logoUrl = null }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  const links = [
    { href: "/#features", label: "Features" },
    { href: "/#storefront", label: "Storefront" },
    { href: "/#pricing", label: "Pricing" },
    { href: "/about", label: "About" },
    { href: "/contact", label: "Contact" },
  ];

  const LogoMark = ({ className = "" }) => (
    logoUrl
      ? <img src={logoUrl} alt="SwiftPOS" className={`h-8 w-auto object-contain ${className}`} />
      : (
        <div className={`flex items-center gap-2.5 ${className}`}>
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center font-bold text-sm shadow-lg shadow-violet-500/30">
            S
          </div>
          <span className="font-bold text-lg text-white">SwiftPOS</span>
        </div>
      )
  );

  return (
    <>
      <nav className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled ? "bg-[#0A0A0F]/95 backdrop-blur-xl border-b border-white/8 shadow-lg shadow-black/20" : "bg-transparent"
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link href="/" className="shrink-0 group hover:opacity-85 transition-opacity">
            <LogoMark />
          </Link>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-1">
            {links.map(l => (
              <a key={l.href} href={l.href}
                className="px-4 py-2 rounded-xl text-sm text-white/60 hover:text-white hover:bg-white/5 transition-all">
                {l.label}
              </a>
            ))}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <Link href="/login" className="hidden sm:block text-sm text-white/60 hover:text-white px-4 py-2 transition-colors">
              Sign in
            </Link>
            <Link href="/register"
              className="text-sm font-semibold bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white px-4 py-2.5 rounded-xl transition-all hover:shadow-lg hover:shadow-violet-500/25 hover:scale-105">
              Start free trial
            </Link>
            {/* Mobile hamburger */}
            <button onClick={() => setMobileOpen(true)} className="md:hidden p-2 rounded-xl text-white/60 hover:text-white hover:bg-white/5">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile drawer */}
      {mobileOpen && (
        <>
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <div className="fixed inset-y-0 right-0 z-50 w-72 bg-[#0F0F17] border-l border-white/10 flex flex-col shadow-2xl">
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
              {logoUrl
                ? <img src={logoUrl} alt="SwiftPOS" className="h-7 w-auto object-contain" />
                : <span className="font-bold text-white">SwiftPOS</span>
              }
              <button onClick={() => setMobileOpen(false)} className="p-1 text-white/50 hover:text-white">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <nav className="flex-1 p-4 space-y-1">
              {links.map(l => (
                <a key={l.href} href={l.href} onClick={() => setMobileOpen(false)}
                  className="block px-4 py-3 rounded-xl text-sm text-white/70 hover:text-white hover:bg-white/5 transition-all">
                  {l.label}
                </a>
              ))}
            </nav>
            <div className="p-4 border-t border-white/10 space-y-2">
              <Link href="/login" onClick={() => setMobileOpen(false)}
                className="block w-full text-center py-2.5 text-sm text-white/70 border border-white/10 rounded-xl hover:bg-white/5">
                Sign in
              </Link>
              <Link href="/register" onClick={() => setMobileOpen(false)}
                className="block w-full text-center py-2.5 text-sm font-semibold bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-xl">
                Start free trial
              </Link>
            </div>
          </div>
        </>
      )}
    </>
  );
}
