"use client";

import React from "react";
import { Card } from "./Card";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/components/shared/LanguageContext";
import { translateUiCopy } from "@/lib/i18n/pageCopy";

export const CHART_COLORS = {
  primary: "var(--chart-primary)",
  secondary: "var(--chart-secondary)",
  tertiary: "var(--chart-tertiary)",
  positive: "var(--chart-positive)",
  lime: "var(--chart-area)",
  neutral: "var(--chart-neutral)",
  danger: "var(--chart-danger)",
} as const;

export const CHART_TOOLTIP_STYLE: React.CSSProperties = {
  backgroundColor: "var(--text)",
  borderRadius: "var(--radius-sm)",
  color: "var(--surface)",
  fontSize: "12px",
  border: "1px solid var(--border-hex)",
};

export interface ChartCardProps {
  title: string;
  description?: string;
  accessibleSummary?: string;
  headerAction?: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}

export function ChartCard({
  title,
  description,
  accessibleSummary,
  headerAction,
  footer,
  className,
  children,
}: ChartCardProps) {
  const { language } = useLanguage();
  return (
    <Card className={cn("space-y-4", className)}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-slate-900">{translateUiCopy(language, title)}</h3>
          {description && <p className="text-xs text-slate-600 mt-0.5">{translateUiCopy(language, description)}</p>}
        </div>
        {headerAction && <div className="shrink-0">{headerAction}</div>}
      </div>

      {accessibleSummary && <p className="sr-only">{translateUiCopy(language, accessibleSummary)}</p>}

      <div className="w-full min-w-0">{children}</div>

      {footer && (
        <div className="pt-3 border-t border-slate-100 text-xs text-slate-600">{typeof footer === "string" ? translateUiCopy(language, footer) : footer}</div>
      )}
    </Card>
  );
}
