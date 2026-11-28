"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LucideIcon,
  Menu,
  X,
  LogOut,
  ChevronDown,
  Sprout,
  MoreHorizontal,
  LayoutDashboard,
  MapPin,
  Calendar,
  CloudSun,
  Bug,
  TrendingUp,
  Package,
  Users,
  Bell,
  Shield,
  Trash2,
  FileText,
  ShoppingCart,
  Search,
  PlusCircle,
  Layers,
  Database,
} from "lucide-react";
import { motion } from "framer-motion";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import { NotificationBell } from "@/components/ui/NotificationBell";
import { useLanguage } from "@/components/shared/LanguageContext";

const ICON_MAP: Record<string, LucideIcon> = {
  LayoutDashboard,
  MapPin,
  Sprout,
  Calendar,
  CloudSun,
  Bug,
  TrendingUp,
  Package,
  Users,
  Bell,
  Shield,
  Trash2,
  FileText,
  ShoppingCart,
  Search,
  PlusCircle,
  Layers,
  Database,
};

export interface PortalNavItem {
  name: string;
  href: string;
  icon?: LucideIcon;
  iconName?: keyof typeof ICON_MAP | string;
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
  brandIconName?: keyof typeof ICON_MAP | string;
  showLanguageSwitcher?: boolean;
  unreadNotifications?: number;
  notificationsHref?: string;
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
    badge: "bg-emerald-50 text-emerald-800 border border-emerald-200",
    activeNav: "bg-[var(--accent-solid)] text-white font-semibold shadow-md shadow-emerald-900/15",
    activeIcon: "text-emerald-700 [[aria-current=page]_&]:text-white",
    activeBottom: "text-emerald-700",
    dot: "bg-emerald-600",
  },
  blue: {
    badge: "bg-blue-50 text-blue-800 border border-blue-200",
    activeNav: "bg-[var(--accent-solid)] text-white font-semibold shadow-md shadow-blue-900/15",
    activeIcon: "text-blue-700 [[aria-current=page]_&]:text-white",
    activeBottom: "text-blue-700",
    dot: "bg-blue-600",
  },
  amber: {
    badge: "bg-amber-50 text-amber-800 border border-amber-200",
    activeNav: "bg-[var(--accent-solid)] text-white font-semibold shadow-md shadow-amber-900/15",
    activeIcon: "text-amber-700 [[aria-current=page]_&]:text-white",
    activeBottom: "text-amber-700",
    dot: "bg-amber-600",
  },
  violet: {
    badge: "bg-violet-50 text-violet-800 border border-violet-200",
    activeNav: "bg-[var(--accent-solid)] text-white font-semibold shadow-md shadow-violet-900/15",
    activeIcon: "text-violet-700 [[aria-current=page]_&]:text-white",
    activeBottom: "text-violet-700",
    dot: "bg-violet-600",
  },
};

export function PortalShell({
  portalName,
  badgeText,
  userName: initialUserName,
  userMeta: initialUserMeta,
  homeHref,
  accent,
  navItems,
  brandIcon,
  brandIconName,
  showLanguageSwitcher = true,
  unreadNotifications = 0,
  notificationsHref,
  children,
}: PortalShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useLanguage();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const getNavLabel = (href: string, fallback: string) =>
    (t.portalNav as Record<string, string>)[href] || fallback;
  const [liveUserName, setLiveUserName] = useState(initialUserName);
  const [liveUserMeta, setLiveUserMeta] = useState(initialUserMeta);
  const [liveUnread, setLiveUnread] = useState(unreadNotifications);
  const [signingOut, setSigningOut] = useState(false);

  const styles = ACCENT_STYLES[accent];
  const localizedPortalName =
    accent === "emerald"
      ? t.roles.farmer
      : accent === "amber"
        ? t.roles.buyer
        : accent === "blue"
          ? t.roles.government
          : t.roles.admin;
  const localizedBadge = localizedPortalName;
  const BrandIcon = brandIcon || (brandIconName ? ICON_MAP[brandIconName] : undefined) || Sprout;
  const mobileBottomItems = navItems.slice(0, 4);
  const hasMoreItems = navItems.length > 4;

  const isNavActive = (href: string) => {
    if (href === homeHref) {
      return pathname === href;
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  useEffect(() => {
    setLiveUserName(initialUserName);
    setLiveUserMeta(initialUserMeta);
  }, [initialUserName, initialUserMeta]);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { credentials: "same-origin" })
      .then(async (res) => {
        if (!active) return;
        if (res.status === 401) {
          router.replace(`/login?next=${encodeURIComponent(pathname || homeHref)}`);
          return;
        }
        const json = await res.json();
        const me = json?.data?.user;
        if (me?.name) {
          setLiveUserName(me.name);
          const meta = me.district || me.organization || me.title || initialUserMeta;
          if (meta) setLiveUserMeta(meta);
        }
      })
      .catch(() => {
        // Keep server-rendered user fallback when offline
      });
    if (notificationsHref) {
      fetch("/api/notifications?summary=true", { credentials: "same-origin" })
        .then((res) => (res.ok ? res.json() : null))
        .then((json) => {
          if (active && typeof json?.data?.unreadCount === "number") {
            setLiveUnread(json.data.unreadCount);
          }
        })
        .catch(() => {
          // Ignore unread badge failure
        });
    }
    return () => {
      active = false;
    };
  }, [homeHref, initialUserMeta, notificationsHref, pathname, router]);

  useEffect(() => {
    if (!sidebarOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSidebarOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [sidebarOpen]);

  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!accountOpen) return;
    const onPointer = (e: MouseEvent) => {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) setAccountOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAccountOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [accountOpen]);

  useEffect(() => {
    setAccountOpen(false);
  }, [pathname]);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.replace("/login");
      router.refresh();
    }
  };

  return (
    <div
      data-portal={accent}
      className="relative isolate min-h-screen bg-surface-muted flex flex-col xl:flex-row portal-shell"
    >
      <div aria-hidden="true" className="portal-ambient pointer-events-none fixed inset-0 -z-10" />
      {/* Keyboard skip-to-content link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-slate-900 focus:text-white focus:text-xs focus:font-semibold focus:shadow-lg"
      >
        {t.common.skipToContent}
      </a>

      {/* Mobile Header */}
      <header className="xl:hidden sticky top-2 z-30 mx-2 mt-2 glass-header border rounded-2xl px-4 h-14 flex items-center justify-between">
        <Link href={homeHref} className="flex items-center gap-2">
          <BrandIcon className={`w-5 h-5 ${styles.activeIcon}`} aria-hidden="true" />
          <span className="font-semibold text-sm text-slate-900">AgriSmart</span>
          <span className={`px-2 py-0.5 rounded-full text-2xs font-medium ${styles.badge}`}>
            {localizedBadge}
          </span>
        </Link>
        <div className="flex items-center gap-2">
          {notificationsHref && (
            <NotificationBell unreadCount={liveUnread} href={notificationsHref} />
          )}
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="p-2 text-slate-700 hover:bg-slate-100 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label={t.common.openNavigation}
            aria-expanded={sidebarOpen}
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Mobile Drawer Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-[2px] xl:hidden animate-in fade-in duration-200"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        aria-label={`${localizedBadge} · ${t.common.mobileNavigation}`}
        className={`portal-sidebar fixed xl:sticky top-0 left-0 z-50 xl:z-20 h-screen w-64 portal-sidebar-bg border-r flex flex-col justify-between transition-transform duration-300 ease-[cubic-bezier(.22,1,.36,1)] shadow-xl xl:shadow-none xl:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand and compact mobile account context */}
        <div className="p-4 border-b border-slate-100">
          <div className="flex items-center justify-between gap-2">
            <Link href="/" className="flex items-center gap-2 min-w-0">
              <span className="icon-chip w-8 h-8 shrink-0 transition-transform duration-300 hover:rotate-6">
                <BrandIcon className={`w-4 h-4 ${styles.activeIcon}`} aria-hidden="true" />
              </span>
              <span className="font-semibold text-base text-slate-900 tracking-tight shrink-0">
                AgriSmart
              </span>
              <span className={`px-2 py-0.5 rounded-full text-2xs font-medium min-w-0 truncate ${styles.badge}`}>
                {localizedBadge}
              </span>
            </Link>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="xl:hidden p-1.5 text-slate-600 hover:bg-slate-100 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label={t.common.closeNavigation}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="mt-4 p-3 rounded-lg bg-slate-50 border border-slate-200/80 xl:hidden">
            <div className="flex items-center justify-between">
              <span className="text-2xs font-medium text-slate-600">{localizedPortalName}</span>
              <span className={`w-2 h-2 rounded-full ${styles.dot}`} aria-hidden="true" />
            </div>
            <div className="font-semibold text-sm text-slate-900 mt-0.5 truncate">
              {liveUserName}
            </div>
            <div className="text-xs text-slate-600 truncate">{liveUserMeta}</div>
          </div>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
          {navItems.map((item) => {
            const isActive = isNavActive(item.href);
            const ItemIcon =
              item.icon || (item.iconName ? ICON_MAP[item.iconName] : undefined) || Sprout;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                onClick={() => setSidebarOpen(false)}
                className={`group relative isolate flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  isActive
                    ? styles.activeNav
                    : "text-slate-700 hover:bg-white/80 hover:text-slate-900"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="portal-nav-indicator"
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 rounded-lg bg-[var(--accent-solid)]"
                    transition={{ type: "spring", stiffness: 420, damping: 36 }}
                  />
                )}
                <ItemIcon
                  aria-hidden="true"
                  className={`w-4 h-4 shrink-0 transition-transform duration-200 group-hover:scale-110 ${
                    isActive ? "text-white" : "text-slate-500"
                  }`}
                />
                <span className="truncate">{getNavLabel(item.href, item.name)}</span>
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="xl:hidden p-3 border-t border-slate-100 space-y-2.5">
          {showLanguageSwitcher && (
            <div className="xl:hidden flex items-center justify-between px-1">
              <span className="text-xs font-medium text-slate-600">{t.common.language}</span>
              <LanguageSwitcher compact />
            </div>
          )}

          <button
            type="button"
            disabled={signingOut}
            onClick={handleSignOut}
            className="flex items-center gap-2.5 w-full px-3 py-2 rounded-lg text-sm text-slate-700 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors"
          >
            <LogOut className="w-4 h-4 text-slate-500" aria-hidden="true" />
            <span>{signingOut ? t.common.signingOut : t.common.signOut}</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main id="main-content" tabIndex={-1} className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 pb-24 xl:pb-8 focus:outline-none">
        <div className="max-w-[88rem] mx-auto">
          <div className="hidden xl:flex items-center justify-between gap-4 h-16 mt-4 mb-6 border rounded-2xl sticky top-3 z-20 glass-header px-5">
            <div className="min-w-0">
              <p className="eyebrow">{localizedPortalName}</p>
              <p className="text-sm text-slate-500 truncate mt-0.5">
                {getNavLabel(navItems.find((item) => isNavActive(item.href))?.href || homeHref, localizedBadge)}
              </p>
            </div>
            <div className="flex items-center gap-3">
              {showLanguageSwitcher && <LanguageSwitcher compact />}
              {notificationsHref && <NotificationBell unreadCount={liveUnread} href={notificationsHref} />}
              <div ref={accountRef} className="relative pl-3 border-l border-slate-200">
                <button
                  type="button"
                  onClick={() => setAccountOpen((v) => !v)}
                  aria-haspopup="menu"
                  aria-expanded={accountOpen}
                  className="flex items-center gap-2.5 rounded-xl py-1 pl-1 pr-2 text-left transition-colors hover:bg-white/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold shadow-sm ring-2 ring-white ${styles.badge}`} aria-hidden="true">
                    {liveUserName.trim().slice(0, 1).toLocaleUpperCase()}
                  </span>
                  <span className="max-w-40">
                    <span className="block text-xs font-semibold text-slate-900 truncate">{liveUserName}</span>
                    <span className="block text-[0.68rem] text-slate-500 truncate">{liveUserMeta}</span>
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 transition-transform duration-200 ${accountOpen ? "rotate-180" : ""}`}
                    aria-hidden="true"
                  />
                </button>

                {accountOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 top-[calc(100%+0.75rem)] z-40 w-60 overflow-hidden rounded-2xl border border-white/80 bg-white/95 backdrop-blur-xl p-2 shadow-2xl ring-1 ring-slate-900/5 animate-in fade-in zoom-in-95 slide-in-from-top-2 duration-200"
                  >
                    <Link
                      role="menuitem"
                      href={homeHref}
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-700 transition-colors hover:bg-white/80 hover:text-slate-900"
                    >
                      <LayoutDashboard className="w-4 h-4 text-slate-500" aria-hidden="true" />
                      <span>{getNavLabel(homeHref, localizedBadge)}</span>
                    </Link>
                    {notificationsHref && (
                      <Link
                        role="menuitem"
                        href={notificationsHref}
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-700 transition-colors hover:bg-white/80 hover:text-slate-900"
                      >
                        <Bell className="w-4 h-4 text-slate-500" aria-hidden="true" />
                        <span>{getNavLabel(notificationsHref, "Notifications")}</span>
                      </Link>
                    )}
                    <div className="my-1 border-t border-slate-200/70" />
                    <button
                      role="menuitem"
                      type="button"
                      disabled={signingOut}
                      onClick={handleSignOut}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50 disabled:opacity-50"
                    >
                      <LogOut className="w-4 h-4" aria-hidden="true" />
                      <span>{signingOut ? t.common.signingOut : t.common.signOut}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
          <div key={pathname} className="portal-content">
            {children}
          </div>
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label={t.common.mobileNavigation}
        className={`xl:hidden fixed bottom-2 left-2 right-2 z-30 glass-header border rounded-2xl px-1 py-1 grid ${
          hasMoreItems ? "grid-cols-5" : "grid-cols-4"
        }`}
      >
        {mobileBottomItems.map((item) => {
          const isActive = isNavActive(item.href);
          const ItemIcon =
            item.icon || (item.iconName ? ICON_MAP[item.iconName] : undefined) || Sprout;
          const label = getNavLabel(item.href, item.name);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={`relative isolate flex flex-col items-center justify-center py-1.5 px-1 rounded-lg text-2xs font-medium transition-colors ${
                isActive ? styles.activeBottom : "text-slate-600"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="portal-bottom-indicator"
                  aria-hidden="true"
                  className="absolute inset-x-2 inset-y-0.5 rounded-lg bg-[var(--accent-bg)] -z-10"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
              <ItemIcon className="w-4 h-4 mb-0.5" aria-hidden="true" />
              <span className="truncate max-w-full">{label.split(" ")[0]}</span>
            </Link>
          );
        })}
        {hasMoreItems && (
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label={t.common.moreNavigationOptions}
            className="flex flex-col items-center justify-center py-1.5 px-1 rounded-lg text-2xs font-medium text-slate-600 hover:text-slate-900"
          >
            <MoreHorizontal className="w-4 h-4 mb-0.5" aria-hidden="true" />
            <span>{t.common.more}</span>
          </button>
        )}
      </nav>
    </div>
  );
}
