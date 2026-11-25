import type { AppLanguage } from "./schemas";

const LOCALE_MAP: Record<AppLanguage, string> = {
  en: "en-LK",
  si: "si-LK",
  ta: "ta-LK",
};

export function getLocale(lang: AppLanguage): string {
  return LOCALE_MAP[lang] || "en-LK";
}

export function formatNumberIntl(
  value: number,
  lang: AppLanguage = "en",
  maximumFractionDigits = 2
): string {
  return new Intl.NumberFormat(getLocale(lang), { maximumFractionDigits }).format(value);
}

export function formatLkrIntl(value: number, lang: AppLanguage = "en"): string {
  return new Intl.NumberFormat(getLocale(lang), {
    style: "currency",
    currency: "LKR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatKgIntl(kg: number, lang: AppLanguage = "en"): string {
  if (kg >= 1000) {
    return `${formatNumberIntl(kg / 1000, lang, 1)} MT`;
  }
  return `${formatNumberIntl(kg, lang, 0)} kg`;
}

export function formatDateIntl(
  value: string | Date,
  lang: AppLanguage = "en"
): string {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat(getLocale(lang), {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

export function formatDateTimeIntl(
  value: string | Date,
  lang: AppLanguage = "en"
): string {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat(getLocale(lang), {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}
