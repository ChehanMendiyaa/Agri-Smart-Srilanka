"use client";

import React from "react";
import Link from "next/link";
import { Sprout } from "lucide-react";
import { useLanguage } from "../shared/LanguageContext";

export function Footer() {
  const { language, setLanguage } = useLanguage();

  return (
    <footer className="bg-slate-900 text-slate-300 py-14 border-t border-slate-800">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 pb-10 border-b border-slate-800">
          {/* Brand */}
          <div className="lg:col-span-2 space-y-3">
            <div className="flex items-center gap-2 text-white">
              <Sprout className="w-5 h-5 text-emerald-400" />
              <span className="font-semibold text-base">AgriSmart Sri Lanka</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              National agricultural intelligence platform connecting Sri Lanka&apos;s 25 districts with crop suitability scoring, AI disease diagnostics, and market forecasting.
            </p>
            <div className="flex items-center gap-1.5 pt-2">
              {(["en", "si", "ta"] as const).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                    language === lang
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-800 text-slate-400 hover:text-white"
                  }`}
                >
                  {lang === "en" ? "English" : lang === "si" ? "සිංහල" : "தமிழ்"}
                </button>
              ))}
            </div>
          </div>

          {/* Portals */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-semibold text-white">Portals</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><Link href="/farmer" className="hover:text-white transition-colors">Farmer Portal</Link></li>
              <li><Link href="/government" className="hover:text-white transition-colors">Government Portal</Link></li>
              <li><Link href="/buyer" className="hover:text-white transition-colors">Buyer Hub</Link></li>
              <li><Link href="/admin" className="hover:text-white transition-colors">Admin Console</Link></li>
            </ul>
          </div>

          {/* Modules */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-semibold text-white">Modules</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><Link href="/farmer/crop-recommendations" className="hover:text-white transition-colors">Crop Recommendation</Link></li>
              <li><Link href="/farmer/disease-detection" className="hover:text-white transition-colors">Disease Detection</Link></li>
              <li><Link href="/government/demand-forecasting" className="hover:text-white transition-colors">Demand Forecasting</Link></li>
              <li><Link href="/farmer/market-prices" className="hover:text-white transition-colors">Market Prices</Link></li>
            </ul>
          </div>

          {/* Data Sources */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-semibold text-white">Data Sources</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>Department of Agriculture (DOA)</li>
              <li>Natural Resources Management Centre</li>
              <li>HARTI Wholesale Bulletins</li>
              <li>OpenStreetMap & Open-Meteo</li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-3">
          <p>© 2026 AgriSmart Sri Lanka. All rights reserved.</p>
          <p>Next.js · Tailwind CSS · Leaflet · Google Gemini</p>
        </div>
      </div>
    </footer>
  );
}
