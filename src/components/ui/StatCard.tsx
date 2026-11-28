"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/components/shared/LanguageContext";
import { isPageCopy, translatePageCopy, translateUiCopy } from "@/lib/i18n/pageCopy";
import { Card } from "./Card";

export interface StatCardProps {
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  icon?: React.ReactNode;
  trend?: {
    label: string;
    tone?: "success" | "warning" | "danger" | "neutral";
  };
  className?: string;
  /** Colour of the icon tile, matching the dashboard palette. */
  tone?: StatTone;
}

export type StatTone = "green" | "amber" | "blue" | "red" | "violet" | "teal";

const TONE_TILES: Record<StatTone, string> = {
  green: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  amber: "bg-amber-50 text-amber-700 ring-amber-100",
  blue: "bg-sky-50 text-sky-700 ring-sky-100",
  red: "bg-rose-50 text-rose-700 ring-rose-100",
  violet: "bg-violet-50 text-violet-700 ring-violet-100",
  teal: "bg-teal-50 text-teal-700 ring-teal-100",
};

const TREND_TONES = {
  success: "text-emerald-700",
  warning: "text-amber-700",
  danger: "text-red-700",
  neutral: "text-slate-600",
};

function localize(language: "en" | "si" | "ta", source: string): string {
  return translateUiCopy(language, source);
}

export function StatCard({ label, value, hint, icon, trend, className, tone }: StatCardProps) {
  const { language } = useLanguage();
  const localizedValue = typeof value === "string" && isPageCopy(value)
    ? translatePageCopy(language, value)
    : value;
  if (tone && icon) {
    return (
      <Card className={cn("relative overflow-hidden flex flex-col items-start gap-2.5 sm:flex-row sm:items-center sm:gap-3.5 min-w-0 hover-lift", className)}>
        <span className={cn("flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-2xl ring-1 [&_svg]:h-5 [&_svg]:w-5 sm:[&_svg]:h-6 sm:[&_svg]:w-6", TONE_TILES[tone])}>
          {icon}
        </span>
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-600 break-words">{localize(language, label)}</p>
          <p className="data-number text-2xl font-bold tracking-tight text-slate-950 leading-tight">{localizedValue}</p>
          {trend ? (
            <p className={cn("text-xs font-medium", TREND_TONES[trend.tone || "neutral"])}>{localize(language, trend.label)}</p>
          ) : typeof hint === "string" ? (
            <p className="text-xs text-slate-500 truncate">{localize(language, hint)}</p>
          ) : hint ? (
            <div className="text-xs text-slate-500">{hint}</div>
          ) : null}
        </div>
      </Card>
    );
  }
  return (
    <Card className={cn("relative overflow-hidden flex flex-col gap-1.5 min-w-0 hover-lift", className)}>
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-[var(--accent-solid)] via-[var(--accent-border)] to-transparent opacity-80" />
      <span aria-hidden="true" className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-[var(--accent-bg)] opacity-70" />
      <div className="relative flex items-center justify-between gap-2 min-w-0">
        <span className="text-xs font-medium text-slate-600 min-w-0 break-words">{localize(language, label)}</span>
        {icon && <span className="icon-chip shrink-0">{icon}</span>}
      </div>
      <div className="relative data-number text-[1.75rem] font-semibold text-slate-950 tracking-tight leading-tight py-1 break-words">{localizedValue}</div>
      {(hint || trend) && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          {trend ? (
            <span className={cn("font-medium", TREND_TONES[trend.tone || "neutral"])}>
              {localize(language, trend.label)}
            </span>
          ) : (
            <span />
          )}
          {typeof hint === "string" ? <span className="text-slate-600">{localize(language, hint)}</span> : hint && <span className="text-slate-600">{hint}</span>}
        </div>
      )}
    </Card>
  );
}
