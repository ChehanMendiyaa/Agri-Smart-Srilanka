"use client";

import React from "react";
import { CheckCircle2, AlertTriangle, AlertOctagon, Info } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/components/shared/LanguageContext";
import { translateUiCopy } from "@/lib/i18n/pageCopy";

export type SemanticTone = "neutral" | "accent" | "success" | "warning" | "danger" | "info";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: SemanticTone;
}

const TONE_CLASSES: Record<SemanticTone, string> = {
  neutral: "bg-slate-100 text-slate-700 border-slate-200",
  accent: "bg-[var(--accent-bg)] text-[var(--accent-fg)] border-[var(--accent-border)]",
  success: "bg-status-successBg text-status-successFg border-status-successBorder",
  warning: "bg-status-warningBg text-status-warningFg border-status-warningBorder",
  danger: "bg-status-dangerBg text-status-dangerFg border-status-dangerBorder",
  info: "bg-status-infoBg text-status-infoFg border-status-infoBorder",
};

export function Badge({ tone = "neutral", className, children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border",
        TONE_CLASSES[tone],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}

export interface StatusPillProps {
  status: string;
  tone?: SemanticTone;
  className?: string;
}

function inferTone(status: string): SemanticTone {
  const s = status.toLowerCase();
  if (
    s.includes("glut") ||
    s.includes("oversupply") ||
    s.includes("critical") ||
    s.includes("not recommended") ||
    s.includes("rejected") ||
    s.includes("high")
  ) {
    return "danger";
  }
  if (
    s.includes("shortage") ||
    s.includes("warning") ||
    s.includes("moderate") ||
    s.includes("conditional") ||
    s.includes("pending") ||
    s.includes("negotiation")
  ) {
    return "warning";
  }
  if (
    s.includes("suitable") ||
    s.includes("balanced") ||
    s.includes("available") ||
    s.includes("confirmed") ||
    s.includes("active") ||
    s.includes("excellent") ||
    s.includes("good") ||
    s.includes("healthy") ||
    s.includes("published")
  ) {
    return "success";
  }
  return "info";
}

const TONE_ICONS: Record<SemanticTone, React.ElementType> = {
  success: CheckCircle2,
  warning: AlertTriangle,
  danger: AlertOctagon,
  info: Info,
  neutral: Info,
  accent: Info,
};

/**
 * Semantic status indicator that always pairs color with an icon and text label.
 */
export function StatusPill({ status, tone, className }: StatusPillProps) {
  const { language } = useLanguage();
  const resolvedTone = tone || inferTone(status);
  const Icon = TONE_ICONS[resolvedTone];

  return (
    <Badge tone={resolvedTone} className={className}>
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{translateUiCopy(language, status)}</span>
    </Badge>
  );
}
