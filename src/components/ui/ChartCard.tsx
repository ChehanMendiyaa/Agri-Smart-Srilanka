"use client";

import React from "react";
import { Card } from "./Card";
import { cn } from "@/lib/utils";

export const CHART_COLORS = {
  primary: "#059669",
  secondary: "#2563eb",
  amber: "#d97706",
  lime: "#84cc16",
  slate: "#475569",
  danger: "#dc2626",
} as const;

export const CHART_TOOLTIP_STYLE: React.CSSProperties = {
  backgroundColor: "#0f172a",
  borderRadius: "8px",
  color: "#ffffff",
  fontSize: "12px",
  border: "none",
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
  return (
    <Card className={cn("space-y-4", className)}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-slate-900">{title}</h3>
          {description && <p className="text-xs text-slate-600 mt-0.5">{description}</p>}
        </div>
        {headerAction && <div className="shrink-0">{headerAction}</div>}
      </div>

      {accessibleSummary && <p className="sr-only">{accessibleSummary}</p>}

      <div className="w-full min-w-0">{children}</div>

      {footer && (
        <div className="pt-3 border-t border-slate-100 text-xs text-slate-600">{footer}</div>
      )}
    </Card>
  );
}
