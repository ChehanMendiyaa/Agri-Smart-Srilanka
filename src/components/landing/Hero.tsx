"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, MapPin, Sprout, CloudSun, Droplets } from "lucide-react";
import { useLanguage } from "../shared/LanguageContext";

export function Hero() {
  const { t } = useLanguage();

  return (
    <section className="relative overflow-hidden py-12 sm:py-16 lg:py-24">
      <div className="absolute inset-0 pointer-events-none opacity-70" aria-hidden="true">
        <div className="absolute -top-36 -right-24 w-[30rem] h-[30rem] rounded-full bg-emerald-100/70 blur-3xl" />
        <div className="absolute -bottom-40 left-[28%] w-[26rem] h-[26rem] rounded-full bg-lime-50 blur-3xl" />
      </div>
      <div className="relative max-w-[88rem] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="badge bg-white/80 text-emerald-900 border border-emerald-200 shadow-sm px-3 py-1.5">
              <span>{t.hero.badge}</span>
            </div>

            <h1 className="text-[2.5rem] sm:text-5xl lg:text-[4.5rem] font-bold text-slate-950 tracking-tight leading-[1.06] max-w-4xl">
              {t.hero.headline}
            </h1>

            <p className="text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
              {t.hero.description}
            </p>

            <div className="flex flex-col sm:flex-row flex-wrap gap-3 pt-1">
              <Link href="/login?mode=register" className="btn-primary px-6 py-3.5 rounded-xl">
                <span>{t.auth.registerTab}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link href="/login" className="btn-secondary px-5 py-3.5 rounded-xl">
                {t.auth.signInTab}
              </Link>
              <Link href="#crop-intelligence" className="btn-secondary px-5 py-3.5 rounded-xl">
                {t.hero.ctaSecondary}
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 sm:gap-8 pt-6 mt-2 border-t border-slate-200/80 max-w-xl">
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
            <div className="hero-panel min-h-[27rem] rounded-[2rem] p-7 shadow-[0_30px_70px_rgba(20,83,45,0.24)]">
              <div className="absolute inset-0 opacity-30" aria-hidden="true" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, rgba(255,255,255,.32) 1px, transparent 0)", backgroundSize: "22px 22px" }} />
              <div className="relative flex flex-col justify-between min-h-[22rem]">
                <div className="flex items-start justify-between gap-4">
                  <div className="max-w-xs">
                    <span className="badge bg-white/10 border border-white/15 text-emerald-50">{t.common.demoData}</span>
                    <h2 className="text-2xl xl:text-3xl font-semibold tracking-tight mt-5">{t.cropRec.title}</h2>
                    <p className="text-sm text-emerald-50/80 leading-relaxed mt-2">{t.cropRec.subtitle}</p>
                  </div>
                  <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center">
                    <MapPin className="w-5 h-5 text-lime-200" aria-hidden="true" />
                  </div>
                </div>

                <div className="relative mt-8">
                  <div className="absolute inset-0 rounded-full bg-lime-300/15 blur-3xl" aria-hidden="true" />
                  <div className="relative grid grid-cols-2 gap-3">
                    {[t.cropRec.selectDistrict, t.cropRec.soilType, t.cropRec.selectSeason, t.cropRec.waterSource].map((label, index) => (
                      <div key={label} className="rounded-2xl border border-white/15 bg-white/[0.08] p-4 backdrop-blur-sm">
                        <div className="flex items-center gap-2 text-emerald-50/70 text-xs">
                          {index === 0 ? <MapPin className="w-4 h-4" /> : index === 1 ? <Sprout className="w-4 h-4" /> : index === 2 ? <CloudSun className="w-4 h-4" /> : <Droplets className="w-4 h-4" />}
                          <span>{label}</span>
                        </div>
                        <div className="mt-4 flex items-center gap-1.5" aria-hidden="true">
                          <span className="w-1.5 h-1.5 rounded-full bg-lime-300" />
                          <span className="h-px flex-1 bg-white/20" />
                          <span className="w-1.5 h-1.5 rounded-full bg-white/45" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
