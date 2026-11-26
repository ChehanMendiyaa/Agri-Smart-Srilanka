"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./Button";
import { useLanguage } from "@/components/shared/LanguageContext";
import { translateCommonLabel } from "@/lib/i18n/translations";

export interface ColumnDef<T> {
  key: string;
  header: string;
  align?: "left" | "right";
  render: (row: T) => React.ReactNode;
  mobileLabel?: string;
}

export interface DataTableProps<T> {
  columns: ColumnDef<T>[];
  data: T[];
  rowKey: (row: T, index: number) => string;
  caption?: string;
  className?: string;
}

/**
 * Responsive data table: renders a semantic HTML table on >= md screens and
 * collapses cleanly into stacked cards below md so 360px viewports never scroll horizontally.
 */
export function DataTable<T>({
  columns,
  data,
  rowKey,
  caption,
  className,
}: DataTableProps<T>) {
  const { language } = useLanguage();
  return (
    <div className={cn("w-full", className)}>
      {/* Desktop table */}
      <div className="hidden md:block bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            {caption && <caption className="sr-only">{translateCommonLabel(language, caption)}</caption>}
            <thead className="sticky top-0 z-10 bg-surface-muted text-slate-600 uppercase text-2xs tracking-wider border-b border-slate-200">
              <tr>
                {columns.map((col) => (
                  <th
                    key={col.key}
                    scope="col"
                    className={cn(
                      "py-3 px-4 font-semibold",
                      col.align === "right" && "text-right"
                    )}
                  >
                    {translateCommonLabel(language, col.header)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {data.map((row, idx) => (
                <tr key={rowKey(row, idx)} className="even:bg-surface-muted/50 hover:bg-surface-green transition-colors">
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={cn("py-3 px-4", col.align === "right" && "text-right")}
                    >
                      {col.render(row)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile card list */}
      <div className="md:hidden space-y-3">
        {data.map((row, idx) => (
          <div
            key={rowKey(row, idx)}
            className="bg-white border border-slate-200 rounded-lg p-4 space-y-2 text-xs"
          >
            {columns.map((col) => (
              <div key={col.key} className="flex items-start justify-between gap-3">
                <span className="text-slate-600 font-medium min-w-0 flex-1">
                  {translateCommonLabel(language, col.mobileLabel || col.header)}
                </span>
                <div className="text-right text-slate-900 min-w-0 flex-1 break-words">{col.render(row)}</div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
}

export function Pagination({ page, totalPages, onPageChange, className }: PaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <nav
      aria-label="Pagination"
      className={cn("flex items-center justify-between gap-3 pt-2", className)}
    >
      <span className="text-xs text-slate-600">
        Page <strong className="text-slate-900">{page}</strong> of{" "}
        <strong className="text-slate-900">{totalPages}</strong>
      </span>
      <div className="flex items-center gap-2">
        <Button
          variant="secondary"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          leftIcon={<ChevronLeft className="w-3.5 h-3.5" />}
        >
          Previous
        </Button>
        <Button
          variant="secondary"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          rightIcon={<ChevronRight className="w-3.5 h-3.5" />}
        >
          Next
        </Button>
      </div>
    </nav>
  );
}
