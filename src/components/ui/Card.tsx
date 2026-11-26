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
        "bg-surface border border-slate-200/80 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.035),0_10px_26px_rgba(15,23,42,0.035)] transition-[border-color,box-shadow,transform] duration-200 hover:border-slate-300/90",
        PADDING_MAP[padding],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
