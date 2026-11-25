import { describe, it, expect } from "vitest";
import { TRANSLATIONS } from "@/lib/i18n/translations";
import {
  formatLkrIntl,
  formatKgIntl,
  formatDateIntl,
} from "@/lib/shared/formatters";

function collectLeafKeys(obj: unknown, prefix = ""): string[] {
  if (typeof obj === "string") return [prefix];
  if (Array.isArray(obj)) {
    return obj.map((_, i) => `${prefix}[${i}]`);
  }
  if (obj && typeof obj === "object") {
    return Object.entries(obj).flatMap(([k, v]) =>
      collectLeafKeys(v, prefix ? `${prefix}.${k}` : k)
    );
  }
  return [];
}

function getAtPath(obj: unknown, path: string): unknown {
  const parts = path.replace(/\[(\d+)\]/g, ".$1").split(".");
  let cur: unknown = obj;
  for (const part of parts) {
    if (cur && typeof cur === "object" && part in (cur as Record<string, unknown>)) {
      cur = (cur as Record<string, unknown>)[part];
    } else {
      return undefined;
    }
  }
  return cur;
}

describe("Phase 9 i18n key parity and Intl formatters", () => {
  it("has complete non-empty key parity across en, si, and ta", () => {
    const enKeys = collectLeafKeys(TRANSLATIONS.en);
    expect(enKeys.length).toBeGreaterThan(50);

    for (const key of enKeys) {
      const siVal = getAtPath(TRANSLATIONS.si, key);
      const taVal = getAtPath(TRANSLATIONS.ta, key);
      expect(typeof siVal, `Missing si key: ${key}`).toBe("string");
      expect(String(siVal).trim().length, `Empty si key: ${key}`).toBeGreaterThan(0);
      expect(typeof taVal, `Missing ta key: ${key}`).toBe("string");
      expect(String(taVal).trim().length, `Empty ta key: ${key}`).toBeGreaterThan(0);
    }
  });

  it("formats currency, quantities, and dates using Intl for en, si, and ta", () => {
    expect(formatLkrIntl(1850, "en")).toMatch(/1,850/);
    expect(formatKgIntl(2500, "en")).toContain("2.5 MT");
    expect(formatDateIntl("2026-11-25", "en")).toBeTruthy();
    expect(formatDateIntl("2026-11-25", "si")).toBeTruthy();
    expect(formatDateIntl("2026-11-25", "ta")).toBeTruthy();
  });
});
