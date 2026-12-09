"use client";

import { Bug, CloudSun, Handshake, LineChart, ShieldCheck, Sprout, Store } from "lucide-react";
import { useLanguage } from "@/components/shared/LanguageContext";
import { Reveal } from "./Reveal";

const FEATURE_ICONS = [Sprout, Bug, CloudSun, Store, Handshake, LineChart];

export function ProblemSection() {
  const { t } = useLanguage();
  return (
    <section id="features" className="scroll-mt-20 bg-white py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto mb-10 max-w-2xl sm:mb-14 text-center">
          <p className="eyebrow">{t.nav.features}</p>
          <h2 className="display-heading mt-3 text-balance text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            {t.landing.featuresTitle}
          </h2>
          <p className="mt-4 text-base leading-7 text-slate-600">{t.landing.featuresDescription}</p>
        </Reveal>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {t.landing.features.map((feature, index) => {
            const Icon = FEATURE_ICONS[index];
            return (
              <Reveal key={feature.title} delay={(index % 3) * 110} className="h-full">
              <article
                className="h-full group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 transition-all sm:p-6 duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-lg hover:shadow-emerald-900/5"
              >
                <span
                  className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-emerald-700 transition-transform duration-300 group-hover:scale-x-100"
                  aria-hidden="true"
                />
                <div className="flex items-center justify-between">
                  <span className="grid h-12 w-12 place-items-center rounded-xl bg-emerald-50 text-emerald-800 transition-colors group-hover:bg-emerald-800 group-hover:text-white">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <span className="text-sm font-semibold tabular-nums text-slate-300">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>
                <h3 className="mt-6 text-lg font-semibold text-slate-900">{feature.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{feature.description}</p>
              </article>
              </Reveal>
            );
          })}
        </div>

        <Reveal>
        <div
          id="trust"
          className="relative mt-8 scroll-mt-24 overflow-hidden rounded-2xl bg-emerald-950 p-5 sm:mt-10 text-white sm:p-8"
        >
          <div
            className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-emerald-500/15 blur-2xl"
            aria-hidden="true"
          />
          <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-white/10 text-emerald-300 ring-1 ring-white/15">
              <ShieldCheck className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-lg font-semibold">{t.landing.trustTitle}</h3>
              <p className="mt-1 max-w-3xl text-sm leading-6 text-emerald-50/80">
                {t.landing.trustDescription}
              </p>
            </div>
          </div>
        </div>
        </Reveal>
      </div>
    </section>
  );
}
