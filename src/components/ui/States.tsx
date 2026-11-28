"use client";

import React from "react";
import { AlertOctagon, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./Button";
import { useLanguage } from "@/components/shared/LanguageContext";
import { isPageCopy, translatePageCopy } from "@/lib/i18n/pageCopy";
import { translateCommonLabel } from "@/lib/i18n/translations";
import { SproutIllustration } from "./AgriIllustration";

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  const { language } = useLanguage();
  const localizedTitle = isPageCopy(title) ? translatePageCopy(language, title) : title;
  const localizedDescription = description && isPageCopy(description)
    ? translatePageCopy(language, description)
    : description;
  return (
    <div
      className={cn(
        "bg-gradient-to-b from-white to-[var(--accent-bg)] border border-dashed border-[var(--accent-border)] rounded-xl p-8 text-center flex flex-col items-center justify-center gap-2 animate-in fade-in zoom-in-95 duration-500",
        className
      )}
    >
      {icon ? (
        <div className="icon-chip w-11 h-11 mb-1">{icon}</div>
      ) : (
        <SproutIllustration className="w-28 h-24 mb-1" />
      )}
      <h3 className="text-sm font-semibold text-slate-900">{localizedTitle}</h3>
      {localizedDescription && <p className="text-xs text-slate-600 max-w-sm">{localizedDescription}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

export interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
  className?: string;
}

export function ErrorState({
  title = "Unable to load data",
  message,
  onRetry,
  retryLabel = "Retry",
  className,
}: ErrorStateProps) {
  const { language } = useLanguage();
  const localizedTitle = title && isPageCopy(title) ? translatePageCopy(language, title) : title;
  const localizedMessage = isPageCopy(message) ? translatePageCopy(language, message) : message;
  const localizedRetry = translateCommonLabel(language, retryLabel);
  return (
    <div
      role="alert"
      className={cn(
        "bg-status-dangerBg border border-status-dangerBorder text-status-dangerFg rounded-xl p-5 animate-in fade-in slide-in-from-top-1 duration-300 flex flex-col sm:flex-row sm:items-center justify-between gap-4",
        className
      )}
    >
      <div className="flex items-start gap-3">
        <AlertOctagon className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <h3 className="text-sm font-semibold">{localizedTitle}</h3>
          <p className="text-xs mt-0.5 opacity-90">{localizedMessage}</p>
        </div>
      </div>
      {onRetry && (
        <Button
          variant="secondary"
          size="sm"
          onClick={onRetry}
          leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
        >
          {localizedRetry}
        </Button>
      )}
    </div>
  );
}

export interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn("shimmer rounded-md", className)}
    />
  );
}

export function SkeletonText({ className }: SkeletonProps) {
  return (
    <div aria-hidden="true" className={cn("space-y-2", className)}>
      <Skeleton className="h-4 w-2/5" />
      <Skeleton className="h-3 w-full" />
      <Skeleton className="h-3 w-4/5" />
    </div>
  );
}

export function SkeletonCard({ className }: SkeletonProps) {
  return (
    <div aria-hidden="true" className={cn("rounded-xl border border-border bg-white p-5 shadow-card", className)}>
      <Skeleton className="h-4 w-1/3" />
      <Skeleton className="mt-4 h-8 w-2/5" />
      <Skeleton className="mt-4 h-3 w-3/4" />
    </div>
  );
}

export function SkeletonTable({ rows = 4, className }: SkeletonProps & { rows?: number }) {
  return (
    <div aria-hidden="true" className={cn("space-y-3", className)}>
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="flex gap-3">
          <Skeleton className="h-8 flex-1" />
          <Skeleton className="h-8 flex-1" />
          <Skeleton className="h-8 flex-1" />
        </div>
      ))}
    </div>
  );
}
