"use client";

import React from "react";
import Link from "next/link";
import { Sprout } from "lucide-react";
import { useLanguage } from "../shared/LanguageContext";

export function Footer() {
  const { language, setLanguage, t } = useLanguage();

  return (
    <footer className="bg-emerald-950 text-emerald-50/80 pt-12 pb-8 sm:pt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 pb-10 border-b border-white/10">
          <div className="lg:col-span-2 space-y-3">
            <div className="flex items-center gap-2 text-white">
              <Sprout className="w-5 h-5 text-emerald-300" aria-hidden="true" />
              <span className="font-semibold text-base">{t.appName}</span>
            </div>
            <p className="text-sm text-emerald-100/70 leading-relaxed max-w-sm">
              {t.footer.ministryNotice}
            </p>
            <div className="flex flex-wrap items-center gap-1.5 pt-2">
              {(["en", "si", "ta"] as const).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                    language === lang
                      ? "bg-emerald-600 text-white"
                      : "bg-white/10 text-emerald-100/80 hover:text-white"
                  }`}
                >
                  {lang === "en" ? "English" : lang === "si" ? "සිංහල" : "தமிழ்"}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            <h4 className="text-sm font-semibold text-white">{t.common.portals}</h4>
            <ul className="space-y-2 text-sm text-emerald-100/70">
              <li><Link href="/farmer" className="hover:text-white transition-colors">{t.roles.farmer}</Link></li>
              <li><Link href="/government" className="hover:text-white transition-colors">{t.roles.government}</Link></li>
              <li><Link href="/buyer" className="hover:text-white transition-colors">{t.roles.buyer}</Link></li>
              <li><Link href="/admin" className="hover:text-white transition-colors">{t.roles.admin}</Link></li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h4 className="text-sm font-semibold text-white">{t.common.modules}</h4>
            <ul className="space-y-2 text-sm text-emerald-100/70">
              <li><Link href="/farmer/crop-recommendations" className="hover:text-white transition-colors">{t.portalNav["/farmer/crop-recommendations"]}</Link></li>
              <li><Link href="/farmer/disease-detection" className="hover:text-white transition-colors">{t.portalNav["/farmer/disease-detection"]}</Link></li>
              <li><Link href="/government/demand-forecasting" className="hover:text-white transition-colors">{t.portalNav["/government/demand-forecasting"]}</Link></li>
              <li><Link href="/farmer/market-prices" className="hover:text-white transition-colors">{t.portalNav["/farmer/market-prices"]}</Link></li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h4 className="text-sm font-semibold text-white">{t.common.dataSources}</h4>
            <ul className="space-y-2 text-sm text-emerald-100/70">
              {t.footer.dataSources.map((source) => <li key={source}>{source}</li>)}
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-sm text-emerald-100/70 gap-3">
          <p>{t.footer.allRightsReserved}</p>
          <p>{t.footer.legalNotice}</p>
        </div>
      </div>
    </footer>
  );
}
