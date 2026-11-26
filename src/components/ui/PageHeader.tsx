"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/components/shared/LanguageContext";
import { translatePageCopy } from "@/lib/i18n/pageCopy";

export interface PageHeaderProps {
  title: string;
  description?: string;
  badge?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}

export function PageHeader({ title, description, badge, actions, className }: PageHeaderProps) {
  const { language } = useLanguage();
  return (
    <div
      className={cn(
        "flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-3 border-b border-slate-200/70",
        className
      )}
    >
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
