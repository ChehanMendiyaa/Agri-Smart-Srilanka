import React from "react";
import { cn } from "@/lib/utils";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: "none" | "sm" | "md" | "lg";
}

const PADDING_MAP = {
  none: "p-0",
  sm: "p-4",
  md: "p-5",
  lg: "p-6",
};

export function Card({ className, padding = "md", children, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "bg-surface border border-slate-200 rounded-lg shadow-2xs",
        PADDING_MAP[padding],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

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

export function StatCard({ label, value, hint, icon, trend, className }: StatCardProps) {
  return (
    <Card className={cn("flex flex-col gap-1.5", className)}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-slate-600">{label}</span>
        {icon && <span className="text-slate-500 shrink-0">{icon}</span>}
      </div>
      <div className="text-2xl font-semibold text-slate-900 tracking-tight">{value}</div>
      {(hint || trend) && (
        <div className="flex items-center justify-between gap-2 text-xs">
          {trend ? (
            <span className={cn("font-medium", TREND_TONES[trend.tone || "neutral"])}>
              {trend.label}
            </span>
          ) : (
            <span />
          )}
          {hint && <span className="text-slate-600">{hint}</span>}
        </div>
      )}
    </Card>
  );
}

export interface PageHeaderProps {
  title: string;
  description?: string;
  badge?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}

export function PageHeader({ title, description, badge, actions, className }: PageHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2",
        className
      )}
    >
      <div className="space-y-1 min-w-0">
        {badge && <div className="mb-1">{badge}</div>}
        <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">{title}</h1>
        {description && (
          <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">{description}</p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
    </div>
  );
}
