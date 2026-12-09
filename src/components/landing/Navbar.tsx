"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Sprout, Menu, X, ArrowRight } from "lucide-react";
import { useLanguage } from "../shared/LanguageContext";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const { t } = useLanguage();

  const navLinks = [
    { label: t.nav.features, href: "#features" },
    { label: t.common.portals, href: "#stakeholders" },
    { label: t.common.dataSources, href: "#trust" },
  ];

  return (
    <header className={`sticky top-0 z-40 w-full border-b border-slate-200 bg-white/90 backdrop-blur-md transition-shadow duration-300 ${scrolled ? "shadow-md shadow-slate-900/5" : ""}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link href="/" className="flex min-w-0 items-center gap-2 text-slate-900">
          <span className="w-9 h-9 rounded-xl bg-emerald-950 text-emerald-50 grid place-items-center shadow-sm">
            <Sprout className="w-5 h-5" aria-hidden="true" />
          </span>
          <span className="truncate font-bold text-sm sm:text-base tracking-tight">{t.appName}</span>
        </Link>

        <nav className="hidden xl:flex items-center gap-6 text-sm font-medium text-slate-600">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="hover:text-emerald-800 transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden xl:flex items-center gap-2 2xl:gap-3">
          <LanguageSwitcher compact />

          <Link href="/login" className="btn-secondary py-2 px-3.5 text-xs sm:text-sm">
            <span>{t.auth.signInTab}</span>
          </Link>
          <Link href="/login?mode=register" className="btn-primary py-2 px-4 text-xs sm:text-sm">
            <span>{t.auth.registerTab}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="xl:hidden p-2 text-slate-700 rounded-lg hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label={mobileMenuOpen ? t.common.closeNavigation : t.common.openNavigation}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="xl:hidden absolute inset-x-0 top-full z-50 flex max-h-[calc(100dvh-4rem)] flex-col gap-6 overflow-y-auto border-b border-t border-slate-100 bg-white px-4 py-5 shadow-xl">
          <nav className="space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-3 rounded-lg text-base font-medium text-slate-700 hover:bg-slate-50"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="space-y-4 pt-6 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-600">{t.common.language}</span>
              <LanguageSwitcher compact />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="btn-secondary w-full justify-center py-2.5 text-sm"
              >
                {t.auth.signInTab}
              </Link>
              <Link
                href="/login?mode=register"
                onClick={() => setMobileMenuOpen(false)}
                className="btn-primary w-full justify-center py-2.5 text-sm"
              >
                <span>{t.auth.registerTab}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
