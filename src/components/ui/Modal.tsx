"use client";

import React, { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./Button";
import { useLanguage } from "@/components/shared/LanguageContext";
import { translateCommonLabel } from "@/lib/i18n/translations";

function useDialogFocusTrap(
  open: boolean,
  onClose: () => void,
  containerRef: React.RefObject<HTMLDivElement | null>
) {
  useEffect(() => {
    if (!open) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const container = containerRef.current;

    const focusableSelector =
      'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

    const focusables = container
      ? Array.from(container.querySelectorAll<HTMLElement>(focusableSelector))
      : [];
    if (focusables[0]) {
      focusables[0].focus();
    } else if (container) {
      container.focus();
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
        return;
      }
      if (e.key === "Tab" && container) {
        const items = Array.from(container.querySelectorAll<HTMLElement>(focusableSelector));
        if (items.length === 0) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previouslyFocused?.focus?.();
    };
  }, [open, onClose, containerRef]);
}

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  size?: "sm" | "md" | "lg";
  children: React.ReactNode;
  footer?: React.ReactNode;
}

const MODAL_SIZES = {
  sm: "max-w-md",
  md: "max-w-xl",
  lg: "max-w-3xl",
};

export function Modal({
  open,
  onClose,
  title,
  description,
  size = "md",
  children,
  footer,
}: ModalProps) {
  const { language } = useLanguage();
  const panelRef = useRef<HTMLDivElement>(null);
  useDialogFocusTrap(open, onClose, panelRef);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={translateCommonLabel(language, title)}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className={cn(
          "bg-white rounded-xl border border-slate-200 shadow-lg w-full max-h-[90vh] flex flex-col overflow-hidden focus:outline-none",
          MODAL_SIZES[size]
        )}
      >
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-slate-100">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-slate-900">{translateCommonLabel(language, title)}</h2>
            {description && <p className="text-xs text-slate-600 mt-0.5">{translateCommonLabel(language, description)}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={language === "si" ? "සංවාදය වසන්න" : language === "ta" ? "உரையாடலை மூடவும்" : "Close dialog"}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto flex-1">{children}</div>

        {footer && (
          <div className="px-5 py-3.5 border-t border-slate-100 bg-slate-50/60 flex items-center justify-end gap-2">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  side?: "left" | "right";
  children: React.ReactNode;
}

export function Drawer({ open, onClose, title, side = "right", children }: DrawerProps) {
  const { language } = useLanguage();
  const panelRef = useRef<HTMLDivElement>(null);
  useDialogFocusTrap(open, onClose, panelRef);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 flex" onClick={onClose}>
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={translateCommonLabel(language, title)}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className={cn(
          "bg-white w-80 max-w-[85vw] h-full border-slate-200 shadow-lg flex flex-col focus:outline-none",
          side === "right" ? "ml-auto border-l" : "mr-auto border-r"
        )}
      >
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-slate-100">
          <h2 className="text-sm font-semibold text-slate-900">{translateCommonLabel(language, title)}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={language === "si" ? "පැති පුවරුව වසන්න" : language === "ta" ? "பக்கப் பலகையை மூடவும்" : "Close drawer"}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-4 overflow-y-auto flex-1">{children}</div>
      </div>
    </div>
  );
}

export interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  loading?: boolean;
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  danger = false,
  loading = false,
}: ConfirmDialogProps) {
  const { language } = useLanguage();
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button
            variant={danger ? "danger" : "primary"}
            size="sm"
            loading={loading}
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <p className="text-sm text-slate-600 leading-relaxed">{translateCommonLabel(language, message)}</p>
    </Modal>
  );
}
