"use client";

import React, { useId } from "react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/components/shared/LanguageContext";
import { translateUiCopy } from "@/lib/i18n/pageCopy";

export interface FieldProps {
  label: string;
  htmlFor?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  className?: string;
  children: React.ReactNode;
}

export function Field({
  label,
  htmlFor,
  hint,
  error,
  required,
  className,
  children,
}: FieldProps) {
  const { language } = useLanguage();
  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={htmlFor} className="block text-xs font-medium text-slate-700">
        {translateUiCopy(language, label)}
        {required && (
          <span className="text-red-600 ml-0.5" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {error ? (
        <p className="text-xs text-red-700 font-medium" role="alert">
          {translateUiCopy(language, error)}
        </p>
      ) : hint ? (
        <p className="text-xs text-slate-600">{translateUiCopy(language, hint)}</p>
      ) : null}
    </div>
  );
}

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, hasError, placeholder, ...props }, ref) => {
    const { language } = useLanguage();
    return (
    <input
      ref={ref}
      aria-invalid={hasError || undefined}
      placeholder={placeholder ? translateUiCopy(language, placeholder) : placeholder}
      className={cn(
        "min-h-11 w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:border-transparent transition-shadow disabled:bg-slate-50 disabled:text-slate-500",
        hasError
          ? "border-red-500 focus:ring-red-500"
          : "border-slate-300 focus:ring-ring",
        className
      )}
      {...props}
    />
    );
  }
);
Input.displayName = "Input";

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  hasError?: boolean;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, hasError, children, ...props }, ref) => {
    const { language } = useLanguage();
    const localizedOptions = React.Children.map(children, (child) => {
      if (!React.isValidElement<{ children?: React.ReactNode }>(child) || child.type !== "option") return child;
      if (typeof child.props.children !== "string") return child;
      return React.cloneElement(child, undefined, translateUiCopy(language, child.props.children));
    });
    return (
    <select
      ref={ref}
      aria-invalid={hasError || undefined}
      className={cn(
        "min-h-11 w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:border-transparent transition-shadow cursor-pointer disabled:bg-slate-50 disabled:text-slate-500",
        hasError
          ? "border-red-500 focus:ring-red-500"
          : "border-slate-300 focus:ring-ring",
        className
      )}
      {...props}
    >
      {localizedOptions}
    </select>
    );
  }
);
Select.displayName = "Select";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  hasError?: boolean;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, hasError, placeholder, ...props }, ref) => {
    const { language } = useLanguage();
    return (
    <textarea
      ref={ref}
      aria-invalid={hasError || undefined}
      placeholder={placeholder ? translateUiCopy(language, placeholder) : placeholder}
      className={cn(
        "min-h-11 w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:border-transparent transition-shadow disabled:bg-slate-50 disabled:text-slate-500",
        hasError
          ? "border-red-500 focus:ring-red-500"
          : "border-slate-300 focus:ring-ring",
        className
      )}
      {...props}
    />
    );
  }
);
Textarea.displayName = "Textarea";

export interface CheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
}

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, label, hint, id, ...props }, ref) => {
    const { language } = useLanguage();
    const generatedId = useId();
    const inputId = id || generatedId;

    return (
      <div className={cn("flex items-start gap-2.5", className)}>
        <input
          ref={ref}
          id={inputId}
          type="checkbox"
          className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-ring cursor-pointer"
          {...props}
        />
        <div className="text-sm leading-snug">
          <label htmlFor={inputId} className="font-medium text-slate-800 cursor-pointer">
            {translateUiCopy(language, label)}
          </label>
          {hint && <p className="text-xs text-slate-600 mt-0.5">{translateUiCopy(language, hint)}</p>}
        </div>
      </div>
    );
  }
);
Checkbox.displayName = "Checkbox";
