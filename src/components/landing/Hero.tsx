"use client";

import Image from "next/image";
import "@fontsource/abhaya-libre/600.css";
import "@fontsource/abhaya-libre/700.css";
import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowRight, Bug, CloudSun, Sprout, Store } from "lucide-react";
import { useLanguage } from "../shared/LanguageContext";

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

const HIGHLIGHT_ICONS = [Sprout, Bug, CloudSun, Store];

export function Hero() {
  const { t } = useLanguage();
  const highlights = t.landing.features.slice(0, 4);

  return (
    <>
    <section className="relative isolate z-10 bg-emerald-950">
      {/* Clip only the background layers, so the floating card strip can overlap below */}
      <div className="absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
        <Image
          src="/images/login-tea-hills.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="login-bg-zoom object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/95 via-emerald-950/80 to-emerald-950/30" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-emerald-950/70 to-transparent" />
      </div>

      <div className="mx-auto max-w-7xl px-4 pb-28 pt-14 sm:px-6 sm:pb-32 sm:pt-24 lg:px-8 lg:pb-40 lg:pt-32">
        <div className="max-w-3xl">
          <div style={delay(100)} className="hero-rise inline-flex max-w-full items-start gap-2 rounded-2xl border border-white/20 sm:items-center sm:rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-medium text-emerald-50 backdrop-blur sm:text-sm">
            <span className="dot-pulse mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400 sm:mt-0" aria-hidden="true" />
            <span>{t.hero.badge}</span>
          </div>

          <h1 style={delay(250)} className="hero-rise display-heading mt-6 text-balance text-3xl font-semibold leading-[1.15] min-[400px]:text-4xl tracking-tight text-white sm:text-5xl lg:text-6xl">
            {t.hero.headline}
          </h1>

          <p style={delay(420)} className="hero-rise mt-5 max-w-2xl text-pretty text-base leading-7 sm:mt-6 sm:leading-8 text-emerald-50/85 sm:text-lg">
            {t.hero.description}
          </p>

          <div style={delay(580)} className="hero-rise mt-8 flex flex-col gap-3 sm:mt-10 sm:flex-row">
            <Link
              href="/login?mode=register"
              className="btn inline-flex min-h-12 items-center justify-center gap-2 bg-white px-6 py-3 text-emerald-950 shadow-lg shadow-black/20 hover:bg-emerald-50"
            >
              <span>{t.auth.registerTab}</span>
              <ArrowRight className="arrow-nudge h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/login"
              className="btn min-h-12 border border-white/35 bg-white/5 px-6 py-3 text-white backdrop-blur hover:bg-white/15"
            >
              {t.auth.signInTab}
            </Link>
          </div>
        </div>
      </div>

    </section>
    <div style={delay(780)} className="hero-rise relative z-20 -mt-14 px-4 sm:-mt-16 sm:px-6 lg:-mt-20 lg:px-8">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-200 shadow-xl shadow-emerald-950/10 lg:grid-cols-4">
        {highlights.map((item, index) => {
          const Icon = HIGHLIGHT_ICONS[index];
          return (
            <div key={item.title} className="flex flex-col items-start gap-3 bg-white p-4 sm:flex-row sm:gap-3.5 sm:p-5">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-emerald-50 text-emerald-800">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                <p className="mt-1 hidden text-xs leading-5 text-slate-600 sm:line-clamp-2 sm:block">
                  {item.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
    </>
  );
}
