"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, MapPin, CheckCircle2 } from "lucide-react";
import { useLanguage } from "../shared/LanguageContext";

export function Hero() {
  const { t } = useLanguage();

  return (
    <section className="section border-b border-slate-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="badge bg-emerald-50 text-emerald-700">
              <span>{t.hero.badge}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 tracking-tight leading-tight">
              {t.hero.headline}
            </h1>

            <p className="text-base text-slate-600 max-w-xl leading-relaxed">
              {t.hero.description}
            </p>

            <div className="flex flex-col sm:flex-row flex-wrap gap-3 pt-1">
              <Link href="/login?mode=register" className="btn-primary px-6 py-3">
                <span>{t.auth.registerTab}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link href="/login" className="btn-secondary px-5 py-3">
                {t.auth.signInTab}
              </Link>
              <Link href="#crop-intelligence" className="btn-secondary px-5 py-3">
                {t.hero.ctaSecondary}
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-slate-100">
              <div>
                <div className="text-lg sm:text-xl font-semibold text-slate-900">
                  {t.hero.metric1Val}
                </div>
                <div className="text-xs text-slate-600 mt-0.5">{t.hero.metric1Label}</div>
              </div>
              <div>
                <div className="text-lg sm:text-xl font-semibold text-slate-900">
                  {t.hero.metric2Val}
                </div>
                <div className="text-xs text-slate-600 mt-0.5">{t.hero.metric2Label}</div>
              </div>
              <div>
                <div className="text-lg sm:text-xl font-semibold text-slate-900">
                  {t.hero.metric3Val}
                </div>
                <div className="text-xs text-slate-600 mt-0.5">{t.hero.metric3Label}</div>
              </div>
            </div>
          </div>

          <div className="hidden lg:block lg:col-span-5">
            <div className="card p-6 space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                  <MapPin className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                  <span>Nuwara Eliya · WU1</span>
                </div>
                <span className="badge bg-emerald-50 text-emerald-700">{t.cropRec.highlySuitable}</span>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600">{t.cropRec.resultsTitle}</span>
                  <span className="font-semibold text-slate-900">Potato (Granola)</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600">{t.cropRec.selectSeason}</span>
                  <span className="font-medium text-slate-900">Maha 2026/27</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600">{t.markets.farmgatePrice}</span>
                  <span className="font-medium text-slate-900">Rs. 280 / kg</span>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 space-y-2">
                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
                  <span>{t.hero.metric1Val} · {t.hero.metric1Label}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
                  <span>OpenStreetMap · Open-Meteo · MongoDB</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
