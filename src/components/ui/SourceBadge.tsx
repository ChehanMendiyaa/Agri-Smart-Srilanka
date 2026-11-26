import React from "react";
import { Database, AlertTriangle, ShieldCheck, Info } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge, SemanticTone } from "./Badge";

export interface SourceBadgeProps {
  source?: string | null;
  asOfDate?: string | Date | null;
  verified?: boolean;
  stale?: boolean;
  locale?: string;
  className?: string;
}

function formatAsOf(value: string | Date | null | undefined, locale = "en-LK"): string | null {
  if (!value) return null;
  const parsed = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return typeof value === "string" ? value : null;
  }
  return new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(parsed);
}

/**
 * Displays dataset provenance (source + as-of date) and unverified/stale indicators.
 */
export function SourceBadge({
  source,
  asOfDate,
  verified = true,
  stale = false,
  locale = "en-LK",
  className,
}: SourceBadgeProps) {
  const formattedDate = formatAsOf(asOfDate, locale);
  const label = !verified
    ? "Unverified"
    : source === "demo"
      ? "Demo data"
      : source || "Unknown source";

  const tone: SemanticTone = !verified || stale || source === "demo" ? "warning" : "neutral";
  const Icon = !verified || stale ? AlertTriangle : Database;

  return (
    <Badge
      tone={tone}
      className={cn("max-w-full min-w-0 font-normal whitespace-normal", className)}
      title={formattedDate ? `${label} · As of ${formattedDate}` : label}
    >
      <Icon className="w-3 h-3 shrink-0" aria-hidden="true" />
      <span className="min-w-0 [overflow-wrap:anywhere]">{label}</span>
      {formattedDate && (
        <span className="opacity-75 shrink-0">· {formattedDate}</span>
      )}
      {stale && <span className="font-semibold">· May be outdated</span>}
    </Badge>
  );
}

export interface ConfidenceBadgeProps {
  method?: string | null;
  errorMetric?: string | null;
  errorValue?: number | null;
  insufficientData?: boolean;
  className?: string;
}

/**
 * Displays forecast confidence based on documented backtest error rather than arbitrary scores.
 */
export function ConfidenceBadge({
  method,
  errorMetric = "sMAPE",
  errorValue,
  insufficientData = false,
  className,
}: ConfidenceBadgeProps) {
  if (insufficientData) {
    return (
      <Badge tone="neutral" className={cn("max-w-full whitespace-normal", className)}>
        <Info className="w-3 h-3 shrink-0" aria-hidden="true" />
        <span>Not enough data</span>
      </Badge>
    );
  }

  const hasError = typeof errorValue === "number" && Number.isFinite(errorValue);
  const tone: SemanticTone = hasError
    ? errorValue <= 15
      ? "success"
      : errorValue <= 30
        ? "warning"
        : "danger"
    : "info";

  return (
    <Badge tone={tone} className={cn("max-w-full whitespace-normal", className)}>
      <ShieldCheck className="w-3 h-3 shrink-0" aria-hidden="true" />
      <span>{method || "Baseline"}</span>
      {hasError && (
        <span className="opacity-80">
          · {errorMetric} {errorValue.toFixed(1)}%
        </span>
      )}
    </Badge>
  );
}
