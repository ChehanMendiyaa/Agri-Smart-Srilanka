"use client";

import React from "react";
import Link from "next/link";
import { Bell } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/components/shared/LanguageContext";

export interface NotificationBellProps {
  unreadCount: number;
  href?: string;
  onClick?: () => void;
  className?: string;
}

export function NotificationBell({
  unreadCount,
  href,
  onClick,
  className,
}: NotificationBellProps) {
  const { language, t } = useLanguage();
  const label =
    unreadCount > 0
      ? t.common.notificationsUnread.replace("{count}", unreadCount.toLocaleString(language))
      : t.common.notifications;

  const content = (
    <>
      <Bell className="w-4 h-4" aria-hidden="true" />
      {unreadCount > 0 && (
        <span className="absolute -top-1 -right-1 min-w-[1.125rem] h-[1.125rem] px-1 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center leading-none">
          {unreadCount > 99 ? "99+" : unreadCount}
        </span>
      )}
    </>
  );

  const sharedClasses = cn(
    "relative inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors",
    className
  );

  if (href) {
    return (
      <Link href={href} aria-label={label} className={sharedClasses}>
        {content}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} aria-label={label} className={sharedClasses}>
      {content}
    </button>
  );
}
