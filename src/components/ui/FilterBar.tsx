import React from "react";
import { cn } from "@/lib/utils";

export interface FilterBarProps extends React.HTMLAttributes<HTMLDivElement> {
  label: string;
}

export function FilterBar({ label, className, children, ...props }: FilterBarProps) {
  return (
    <div
      role="search"
      aria-label={label}
      className={cn("flex flex-col gap-3 rounded-xl border border-border bg-white p-4 shadow-card sm:flex-row sm:flex-wrap sm:items-end", className)}
      {...props}
    >
      {children}
    </div>
  );
}
