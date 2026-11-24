"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Sprout, Menu, X, ArrowRight } from "lucide-react";
import { useLanguage } from "../shared/LanguageContext";

const NAV_LINKS = [
  { label: "Challenges", href: "#challenges" },
  { label: "Crop Intelligence", href: "#crop-intelligence" },
  { label: "Disease AI", href: "#disease-ai" },
  { label: "Demand Forecast", href: "#national-demand" },
  { label: "Portals", href: "#stakeholders" },
];

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { language, setLanguage } = useLanguage();

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 border-b border-slate-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 text-slate-900">
          <Sprout className="w-5 h-5 text-emerald-600" />
          <span className="font-semibold text-base tracking-tight">AgriSmart</span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-6 text-sm text-slate-600">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="hover:text-slate-900 transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Right Controls */}
        <div className="hidden md:flex items-center gap-3">
          <div className="flex items-center bg-slate-100 rounded-lg p-0.5 text-xs">
            {(["en", "si", "ta"] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setLanguage(lang)}
                className={`px-2 py-1 rounded-md font-medium transition-colors ${
                  language === lang
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                {lang === "en" ? "EN" : lang === "si" ? "සිං" : "தமி"}
              </button>
            ))}
          </div>

          <Link href="/login" className="btn-primary py-2 px-4 text-xs sm:text-sm">
            <span>Open Dashboard</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="md:hidden p-2 text-slate-700 rounded-lg hover:bg-slate-100"
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-x-0 top-16 bottom-0 bg-white z-50 px-4 py-6 flex flex-col justify-between border-t border-slate-100 overflow-y-auto">
          <nav className="space-y-1">
            {NAV_LINKS.map((link) => (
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
              <span className="text-xs font-medium text-slate-500">Language</span>
              <div className="flex items-center gap-1">
                {(["en", "si", "ta"] as const).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setLanguage(lang)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                      language === lang
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {lang === "en" ? "English" : lang === "si" ? "සිංහල" : "தமிழ்"}
                  </button>
                ))}
              </div>
            </div>

            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="btn-primary w-full py-3"
            >
              Open Dashboard
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
