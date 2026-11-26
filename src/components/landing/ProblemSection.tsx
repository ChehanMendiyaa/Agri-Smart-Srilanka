"use client";

import { Bug, CloudSun, Handshake, LineChart, Sprout, Store } from "lucide-react";
import { useLanguage } from "@/components/shared/LanguageContext";

const FEATURE_ICONS = [Sprout, Bug, CloudSun, Store, Handshake, LineChart];

export function ProblemSection() {
  const { t } = useLanguage();
  return (
    <section id="features" className="section bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <p className="eyebrow text-primary">{t.nav.features}</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            {t.landing.featuresTitle}
          </h2>
          <p className="mt-4 text-base leading-7 text-muted-foreground">
            {t.landing.featuresDescription}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {t.landing.features.map((feature, index) => {
            const Icon = FEATURE_ICONS[index];
            return (
              <article key={feature.title} className="rounded-xl border border-border bg-white p-5 transition-colors hover:border-primary/25 sm:p-6">
                <span className="grid h-10 w-10 place-items-center rounded-lg bg-primary/8 text-primary">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-base font-semibold text-foreground">{feature.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{feature.description}</p>
              </article>
            );
          })}
        </div>

        <div id="trust" className="mt-6 flex scroll-mt-24 flex-col gap-3 rounded-xl border border-border bg-surface-warm p-5 sm:flex-row sm:items-start sm:p-6">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-primary/8 text-primary">
            <LineChart className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h3 className="font-semibold text-foreground">{t.landing.trustTitle}</h3>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">{t.landing.trustDescription}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
