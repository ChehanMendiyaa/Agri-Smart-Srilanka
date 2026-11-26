"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/components/shared/LanguageContext";
import { translateCommonLabel } from "@/lib/i18n/translations";
import { isPageCopy, translatePageCopy } from "@/lib/i18n/pageCopy";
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
}

const TREND_TONES = {
  success: "text-emerald-700",
  warning: "text-amber-700",
  danger: "text-red-700",
  neutral: "text-slate-600",
};

function localize(language: "en" | "si" | "ta", source: string): string {
  const common = translateCommonLabel(language, source);
  if (common !== source) return common;
  return isPageCopy(source) ? translatePageCopy(language, source) : source;
}

export function StatCard({ label, value, hint, icon, trend, className }: StatCardProps) {
  const { language } = useLanguage();
  const localizedValue = typeof value === "string" && isPageCopy(value)
    ? translatePageCopy(language, value)
    : value;
  return (
    <Card className={cn("flex flex-col gap-1.5 min-w-0", className)}>
      <div className="flex items-center justify-between gap-2 min-w-0">
        <span className="text-xs font-medium text-slate-600 min-w-0 break-words">{localize(language, label)}</span>
        {icon && <span className="text-slate-500 shrink-0">{icon}</span>}
      </div>
      <div className="text-[1.75rem] font-semibold text-slate-950 tracking-tight leading-tight py-1 break-words">{localizedValue}</div>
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
