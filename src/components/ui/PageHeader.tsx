"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/components/shared/LanguageContext";
import { translatePageCopy } from "@/lib/i18n/pageCopy";
import Image from "next/image";
import { TerraceScene } from "./AgriIllustration";

export interface PageHeaderProps {
  title: string;
  description?: string;
  badge?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
  /** "photo" renders the hero banner with the tea-hills photograph. */
  variant?: "default" | "photo";
}

export function PageHeader({ title, description, badge, actions, className, variant = "default" }: PageHeaderProps) {
  const { language } = useLanguage();
  if (variant === "photo") {
    return (
      <section
        className={cn(
          "relative isolate overflow-hidden flex flex-col gap-5 rounded-2xl p-6 text-white shadow-[var(--shadow-float)] sm:p-8 lg:flex-row lg:items-end lg:justify-between",
          className
        )}
      >
        <Image
          src="/images/login-tea-hills.jpg"
          alt=""
          fill
          priority
          sizes="(min-width: 1280px) 1100px, 100vw"
          className="login-bg-zoom -z-20 object-cover"
        />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0b1f17]/90 via-[#0f2a1f]/70 to-[#0b1f17]/25" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[var(--accent-solid)] opacity-20 mix-blend-color" />
        <div className="max-w-2xl space-y-3 min-w-0">
          {badge && <div>{badge}</div>}
          <h1 className="text-3xl font-bold tracking-tight leading-tight drop-shadow sm:text-4xl">
            {translatePageCopy(language, title)}
          </h1>
          {description && (
            <p className="text-sm text-white/85 leading-relaxed sm:text-base">
              {translatePageCopy(language, description)}
            </p>
          )}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
      </section>
    );
  }
  return (
    <div
      className={cn(
        "relative isolate overflow-hidden flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 rounded-2xl border border-[var(--accent-border)] bg-gradient-to-br from-white via-white to-[var(--accent-bg)] px-5 py-5 sm:px-6 sm:py-6 shadow-[var(--shadow-card)]",
        className
      )}
    >
      <TerraceScene className="absolute bottom-0 right-0 -z-10 h-1/2 w-full opacity-50 sm:inset-y-0 sm:h-full sm:w-[min(32rem,75%)] sm:opacity-90" />
      <span aria-hidden="true" className="absolute left-0 top-5 bottom-5 w-1 rounded-r-full bg-[var(--accent-solid)]" />
      <div className="space-y-1 min-w-0">
        {badge && <div className="mb-1">{badge}</div>}
        <h1 className="text-2xl sm:text-[1.8rem] font-bold text-slate-950 tracking-tight leading-tight">
          {translatePageCopy(language, title)}
        </h1>
        {description && (
          <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
            {translatePageCopy(language, description)}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
    </div>
  );
}
