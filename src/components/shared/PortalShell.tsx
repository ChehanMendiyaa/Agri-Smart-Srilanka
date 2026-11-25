"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LucideIcon, Menu, X, LogOut, Sprout } from "lucide-react";
import { useLanguage } from "./LanguageContext";

export interface PortalNavItem {
  name: string;
  href: string;
  icon: LucideIcon;
}

export type PortalAccent = "emerald" | "blue" | "amber" | "violet";

interface PortalShellProps {
  portalName: string;
  badgeText: string;
  userName: string;
  userMeta: string;
  homeHref: string;
  accent: PortalAccent;
  navItems: PortalNavItem[];
  brandIcon?: LucideIcon;
  showLanguageSwitcher?: boolean;
  children: React.ReactNode;
}

const ACCENT_STYLES: Record<
  PortalAccent,
  {
    badge: string;
    activeNav: string;
    activeIcon: string;
    activeBottom: string;
    dot: string;
  }
> = {
  emerald: {
    badge: "bg-emerald-50 text-emerald-700",
    activeNav: "bg-emerald-50 text-emerald-700 font-medium",
    activeIcon: "text-emerald-600",
    activeBottom: "text-emerald-600",
    dot: "bg-emerald-500",
  },
  blue: {
    badge: "bg-blue-50 text-blue-700",
    activeNav: "bg-blue-50 text-blue-700 font-medium",
    activeIcon: "text-blue-600",
    activeBottom: "text-blue-600",
    dot: "bg-blue-500",
  },
  amber: {
    badge: "bg-amber-50 text-amber-700",
    activeNav: "bg-amber-50 text-amber-700 font-medium",
    activeIcon: "text-amber-600",
    activeBottom: "text-amber-600",
    dot: "bg-amber-500",
  },
  violet: {
    badge: "bg-violet-50 text-violet-700",
    activeNav: "bg-violet-50 text-violet-700 font-medium",
    activeIcon: "text-violet-600",
    activeBottom: "text-violet-600",
    dot: "bg-violet-500",
  },
};

export function PortalShell({
  portalName,
  badgeText,
  userName,
  userMeta,
  homeHref,
  accent,
  navItems,
  brandIcon: BrandIcon = Sprout,
  showLanguageSwitcher = true,
  children,
}: PortalShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { language, setLanguage } = useLanguage();
  const styles = ACCENT_STYLES[accent];
  const mobileBottomItems = navItems.slice(0, 4);

  const handleSignOut = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col md:flex-row">
      {/* Mobile Header */}
      <header className="md:hidden sticky top-0 z-30 bg-white border-b border-slate-200 px-4 h-14 flex items-center justify-between">
        <Link href={homeHref} className="flex items-center gap-2">
          <BrandIcon className={`w-5 h-5 ${styles.activeIcon}`} />
          <span className="font-semibold text-sm text-slate-900">AgriSmart</span>
          <span className={`px-2 py-0.5 rounded-full text-2xs font-medium ${styles.badge}`}>
            {badgeText}
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>
      </header>

      {/* Mobile Drawer Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/30 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed md:sticky top-0 left-0 z-50 md:z-20 h-screen w-64 bg-white border-r border-slate-200 flex flex-col justify-between transition-transform duration-200 ease-out md:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Top Brand + User */}
        <div className="p-4 border-b border-slate-100">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2">
              <BrandIcon className={`w-5 h-5 ${styles.activeIcon}`} />
              <span className="font-semibold text-base text-slate-900 tracking-tight">
                AgriSmart
              </span>
              <span className={`px-2 py-0.5 rounded-full text-2xs font-medium ${styles.badge}`}>
                {badgeText}
              </span>
            </Link>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="md:hidden p-1.5 text-slate-500 hover:bg-slate-100 rounded-lg"
              aria-label="Close menu"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-4 p-3 rounded-lg bg-slate-50 border border-slate-200/70">
            <div className="flex items-center justify-between">
              <span className="text-2xs font-medium text-slate-500">{portalName}</span>
              <span className={`w-1.5 h-1.5 rounded-full ${styles.dot}`} />
            </div>
            <div className="font-medium text-sm text-slate-900 mt-0.5 truncate">
              {userName}
            </div>
            <div className="text-xs text-slate-500 truncate">{userMeta}</div>
          </div>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                  isActive
                    ? styles.activeNav
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <item.icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? styles.activeIcon : "text-slate-400"
                  }`}
                />
                <span className="truncate">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-3 border-t border-slate-100 space-y-2">
          {showLanguageSwitcher && (
            <div className="flex items-center justify-between px-2 py-1">
              <span className="text-xs text-slate-500">Language</span>
              <div className="flex items-center gap-1">
                {(["en", "si", "ta"] as const).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setLanguage(lang)}
                    className={`px-2 py-0.5 rounded text-xs font-medium transition-colors ${
                      language === lang
                        ? styles.badge
                        : "text-slate-500 hover:bg-slate-100"
                    }`}
                  >
                    {lang === "en" ? "EN" : lang === "si" ? "සිං" : "தமி"}
                  </button>
                ))}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={handleSignOut}
            className="flex items-center gap-2.5 w-full px-3 py-2 rounded-lg text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
          >
            <LogOut className="w-4 h-4 text-slate-400" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 pb-20 md:pb-8">
        <div className="max-w-6xl mx-auto">{children}</div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-slate-200 px-2 py-1 grid grid-cols-4">
        {mobileBottomItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-lg text-2xs font-medium transition-colors ${
                isActive ? styles.activeBottom : "text-slate-500"
              }`}
            >
              <item.icon className="w-4 h-4 mb-0.5" />
              <span className="truncate max-w-full">{item.name.split(" ")[0]}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
