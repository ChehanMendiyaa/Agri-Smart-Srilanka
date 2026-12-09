import { describe, it, expect } from "vitest";
import { TRANSLATIONS, translateApiError, translateCommonLabel } from "@/lib/i18n/translations";
import { PAGE_COPY_KEYS, translatePageCopy } from "@/lib/i18n/pageCopy";
import {
  formatLkrIntl,
  formatKgIntl,
  formatDateIntl,
} from "@/lib/shared/formatters";

function collectLeafKeys(obj: unknown, prefix = ""): string[] {
  if (typeof obj === "string") return [prefix];
  if (Array.isArray(obj)) {
    return obj.flatMap((value, i) => collectLeafKeys(value, `${prefix}[${i}]`));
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
  it("localizes API error codes and falls back to English for unknown codes", () => {
    expect(translateApiError("si", "ERR_UNAUTHORIZED")).not.toBe(TRANSLATIONS.en.apiErrors.unauthorized);
    expect(translateApiError("ta", "ERR_RATE_LIMITED")).not.toBe(TRANSLATIONS.en.apiErrors.rateLimited);
    expect(translateApiError("si", "ERR_NOT_DEFINED")).toBe(TRANSLATIONS.en.apiErrors.requestFailed);
  });

  it("returns error codes and messages from every API failure response", async () => {
    const fs = await import("node:fs");
    const path = await import("node:path");
    const ts = await import("typescript");
    const apiRoot = path.join(process.cwd(), "src", "app", "api");
    let failureCount = 0;
    const visitDir = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const filePath = path.join(dir, entry.name);
        if (entry.isDirectory()) visitDir(filePath);
        else if (entry.name === "route.ts") {
          const source = fs.readFileSync(filePath, "utf8");
          const tree = ts.createSourceFile(filePath, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
          const visit = (node: import("typescript").Node) => {
            if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression) &&
              node.expression.expression.getText(tree) === "NextResponse" && node.expression.name.text === "json") {
              const body = node.arguments[0];
              if (body && ts.isObjectLiteralExpression(body)) {
                const props = body.properties.filter(ts.isPropertyAssignment);
                const hasFalseSuccess = props.some((p) => p.name.getText(tree).replace(/[\"']/g, "") === "success" && p.initializer.kind === ts.SyntaxKind.FalseKeyword);
                if (hasFalseSuccess) {
                  failureCount += 1;
                  const names = new Set(props.map((p) => p.name.getText(tree).replace(/[\"']/g, "")));
                  expect(names.has("code"), `${filePath} has an API failure without a code`).toBe(true);
                  expect(names.has("message"), `${filePath} has an API failure without a message`).toBe(true);
                }
              }
            }
            ts.forEachChild(node, visit);
          };
          visit(tree);
        }
      }
    };
    visitDir(apiRoot);
    expect(failureCount).toBeGreaterThan(0);
  });

  it("translates the demand forecast and disease screening notices in all supported locales", () => {
    expect(TRANSLATIONS.en.disease.screeningNotice).toBe("Preliminary screening — not a diagnosis. Requires expert verification.");
    expect(TRANSLATIONS.si.governmentDemandForecasting.title).not.toBe(TRANSLATIONS.en.governmentDemandForecasting.title);
    expect(TRANSLATIONS.ta.governmentDemandForecasting.chartTitle).not.toBe(TRANSLATIONS.en.governmentDemandForecasting.chartTitle);
  });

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

  it("translates static page headers, stats, form labels, table columns, options, buttons, and feedback states", async () => {
    const fs = await import("node:fs");
    const path = await import("node:path");
    const ts = await import("typescript");
    const appRoot = path.join(process.cwd(), "src", "app");
    const sourceFiles: string[] = [];
    const visitDir = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const entryPath = path.join(dir, entry.name);
        if (entry.isDirectory()) visitDir(entryPath);
        else if (/\.tsx?$/.test(entry.name)) sourceFiles.push(entryPath);
      }
    };
    visitDir(appRoot);

    const copyKeys = new Set(PAGE_COPY_KEYS);
    const required = new Set<string>();
    for (const filePath of sourceFiles) {
      const source = fs.readFileSync(filePath, "utf8");
      const tree = ts.createSourceFile(filePath, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
      const findCopy = (node: import("typescript").Node) => {
        if (
          (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) &&
          ts.isIdentifier(node.tagName) &&
          ["PageHeader", "StatCard", "EmptyState", "ErrorState", "Field", "Input", "Select", "DataTable"].includes(node.tagName.text)
        ) {
          const component = node.tagName.text;
          for (const attribute of node.attributes.properties) {
            const propName = ts.isJsxAttribute(attribute) ? attribute.name.getText(tree) : "";
            const relevantProps: Record<string, string[]> = {
              PageHeader: ["title", "description"],
              StatCard: ["label", "hint"],
              EmptyState: ["title", "description"],
              ErrorState: ["title", "message"],
              Field: ["label", "hint", "error"],
              Input: ["placeholder", "aria-label"],
              Select: ["placeholder", "aria-label"],
              DataTable: ["caption"],
            };
            if (
              ts.isJsxAttribute(attribute) &&
              relevantProps[component]?.includes(propName) &&
              attribute.initializer &&
              ts.isStringLiteral(attribute.initializer)
            ) {
              required.add(attribute.initializer.text);
            }
            if (
              component === "StatCard" &&
              ts.isJsxAttribute(attribute) &&
              attribute.name.getText(tree) === "trend" &&
              attribute.initializer &&
              ts.isJsxExpression(attribute.initializer) &&
              attribute.initializer.expression &&
              ts.isObjectLiteralExpression(attribute.initializer.expression)
            ) {
              for (const property of attribute.initializer.expression.properties) {
                if (
                  ts.isPropertyAssignment(property) &&
                  property.name.getText(tree) === "label" &&
                  ts.isStringLiteral(property.initializer)
                ) {
                  required.add(property.initializer.text);
                }
              }
            }
          }
        }
        if (ts.isPropertyAssignment(node) && ["header", "mobileLabel"].includes(node.name.getText(tree)) && ts.isStringLiteral(node.initializer)) {
          required.add(node.initializer.text);
        }
        if (ts.isJsxElement(node) && ts.isIdentifier(node.openingElement.tagName)) {
          const tag = node.openingElement.tagName.text;
          if (tag === "option" || tag === "Button") {
            for (const child of node.children) {
              if (ts.isJsxText(child) && /[A-Za-z]{3,}/.test(child.getText(tree).trim())) required.add(child.getText(tree).trim());
            }
          }
        }
        ts.forEachChild(node, findCopy);
      };
      findCopy(tree);
    }

    const missing: string[] = [];
    for (const source of Array.from(required)) {
      if (!/[A-Za-z]{3}/.test(source)) continue;
      const isTranslated = copyKeys.has(source) ||
        translateCommonLabel("si", source) !== source && translateCommonLabel("ta", source) !== source;
      if (!isTranslated) missing.push(source);
      if (copyKeys.has(source)) {
        expect(translatePageCopy("si", source).length).toBeGreaterThan(0);
        expect(translatePageCopy("ta", source).length).toBeGreaterThan(0);
      }
    }
    expect(missing, `Missing localized static UI copy:\n${missing.join("\n")}`).toEqual([]);
  });

  it("formats currency, quantities, and dates using Intl for en, si, and ta", () => {
    expect(formatLkrIntl(1850, "en")).toMatch(/1,850/);
    expect(formatKgIntl(2500, "en")).toContain("2.5 MT");
    expect(formatDateIntl("2026-11-25", "en")).toBeTruthy();
    expect(formatDateIntl("2026-11-25", "si")).toBeTruthy();
    expect(formatDateIntl("2026-11-25", "ta")).toBeTruthy();
  });
});
