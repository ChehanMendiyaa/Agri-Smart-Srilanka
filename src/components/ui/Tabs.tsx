"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/components/shared/LanguageContext";

export interface TabOption {
  id: string;
  label: string;
  count?: number;
}

export interface TabsProps {
  options: TabOption[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
  "aria-label"?: string;
}

export function Tabs({
  options,
  value,
  onChange,
  className,
  "aria-label": ariaLabel,
}: TabsProps) {
  const { t } = useLanguage();
  return (
    <div
      role="tablist"
      aria-label={ariaLabel || t.common.sectionTabs}
      className={cn(
        "inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 border border-slate-200",
        className
      )}
    >
      {options.map((opt) => {
        const active = opt.id === value;
        return (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.id)}
            className={cn(
              "px-3 py-1.5 rounded-md text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              active
                ? "bg-white text-slate-900 shadow-2xs"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/50"
            )}
          >
            <span>{opt.label}</span>
            {typeof opt.count === "number" && (
              <span
                className={cn(
                  "ml-1.5 px-1.5 py-0.2 rounded-full text-2xs",
                  active ? "bg-slate-100 text-slate-800" : "bg-slate-200/80 text-slate-600"
                )}
              >
                {opt.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
