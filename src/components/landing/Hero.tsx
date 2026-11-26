"use client";

import Link from "next/link";
import { ArrowUpRight, Map, Sprout, Workflow } from "lucide-react";
import { useLanguage } from "../shared/LanguageContext";

export function Hero() {
  const { t } = useLanguage();

  return (
    <section className="relative overflow-hidden border-b border-border bg-surface-warm">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.05fr_.95fr] lg:px-8 lg:py-24">
        <div className="max-w-2xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/15 bg-white px-3 py-1.5 text-sm font-medium text-primary">
            <Sprout className="h-4 w-4" aria-hidden="true" />
            <span>{t.hero.badge}</span>
          </div>
          <h1 className="text-balance text-4xl font-semibold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            {t.hero.headline}
          </h1>
          <p className="mt-6 max-w-xl text-pretty text-base leading-8 text-muted-foreground sm:text-lg">
            {t.hero.description}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/login?mode=register" className="btn-primary min-h-11 justify-center px-5 py-3">
              <span>{t.auth.registerTab}</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="/login" className="btn-secondary min-h-11 justify-center px-5 py-3">
              {t.auth.signInTab}
            </Link>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-xl" aria-hidden="true">
          <div className="absolute -inset-5 rounded-[2rem] bg-primary/5" />
          <div className="relative overflow-hidden rounded-2xl border border-border bg-white p-5 shadow-card sm:p-7">
            <svg viewBox="0 0 600 420" className="h-auto w-full" fill="none" role="presentation">
              <rect x="1" y="1" width="598" height="418" rx="20" fill="var(--surface-warm)" />
              <path d="M25 310C107 257 165 278 232 224C294 174 350 183 412 128C468 79 519 87 575 42" stroke="var(--earth-line)" strokeWidth="2" />
              <path d="M25 355C102 302 169 324 248 263C319 208 370 219 436 161C492 112 537 119 575 89" stroke="var(--earth-border)" strokeWidth="2" />
              <path d="M25 397C102 352 179 369 265 309C336 259 394 266 456 209C507 163 547 169 575 145" stroke="var(--earth-line)" strokeWidth="2" />
              <path d="M72 261C150 205 215 214 269 170C329 120 367 132 431 79" stroke="var(--earth-border)" strokeWidth="2" />
              <path d="M141 396V225M225 396V255M309 396V216M393 396V178M477 396V135" stroke="var(--earth-grid)" strokeWidth="1.5" />
              <path d="M52 341H556M52 298H556M52 255H556M52 212H556M52 169H556M52 126H556" stroke="var(--earth-grid)" strokeWidth="1.5" />
              <path d="M119 332C167 298 191 315 240 278S325 246 368 213s69-25 112-59" stroke="var(--brand-forest)" strokeWidth="4" strokeLinecap="round" />
              <circle cx="119" cy="332" r="7" fill="var(--brand-forest)" stroke="white" strokeWidth="4" />
              <circle cx="240" cy="278" r="7" fill="var(--brand-forest)" stroke="white" strokeWidth="4" />
              <circle cx="368" cy="213" r="7" fill="var(--brand-forest)" stroke="white" strokeWidth="4" />
              <circle cx="480" cy="154" r="7" fill="var(--brand-forest)" stroke="white" strokeWidth="4" />
              <rect x="334" y="40" width="208" height="92" rx="14" fill="white" stroke="var(--earth-border)" />
              <circle cx="365" cy="73" r="15" fill="var(--surface-green)" />
              <path d="M359 73l4 4 8-9" stroke="var(--brand-forest)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              <rect x="390" y="62" width="119" height="8" rx="4" fill="var(--earth-line)" />
              <rect x="390" y="79" width="86" height="6" rx="3" fill="var(--earth-grid)" />
              <rect x="355" y="105" width="154" height="6" rx="3" fill="var(--earth-grid)" />
            </svg>
            <div className="mt-4 flex items-center gap-3 border-t border-border pt-4 text-sm text-muted-foreground">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary/10 text-primary"><Map className="h-4 w-4" /></span>
              <span className="min-w-0 flex-1">{t.landing.visualCaption}</span>
              <Workflow className="h-4 w-4 shrink-0 text-primary" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
