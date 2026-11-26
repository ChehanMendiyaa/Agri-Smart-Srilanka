"use client";

import React from "react";
import { useLanguage } from "@/components/shared/LanguageContext";
import { Language } from "@/lib/i18n/translations";
import { cn } from "@/lib/utils";

export interface LanguageSwitcherProps {
  className?: string;
  compact?: boolean;
}

const LANG_OPTIONS: { id: Language; shortLabel: string; fullLabel: string }[] = [
  { id: "en", shortLabel: "EN", fullLabel: "English" },
  { id: "si", shortLabel: "සිං", fullLabel: "සිංහල" },
  { id: "ta", shortLabel: "தமி", fullLabel: "தமிழ்" },
];

export function LanguageSwitcher({ className, compact = false }: LanguageSwitcherProps) {
  const { language, setLanguage, t } = useLanguage();

  return (
    <div
      role="group"
      aria-label={t.common.language}
      className={cn(
        "inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 border border-slate-200",
        className
      )}
    >
      {LANG_OPTIONS.map((opt) => {
        const active = language === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => setLanguage(opt.id)}
            aria-pressed={active}
            aria-label={opt.fullLabel}
            className={cn(
              "px-2.5 py-1 rounded-md text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              active
                ? "bg-white text-slate-900 shadow-2xs font-semibold"
                : "text-slate-600 hover:text-slate-900"
            )}
          >
            {compact ? opt.shortLabel : opt.fullLabel}
          </button>
        );
      })}
    </div>
  );
}
