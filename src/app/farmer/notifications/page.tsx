"use client";

import React, { useState } from "react";
import Link from "next/link";
import useSWR from "swr";
import {
  AlertTriangle,
  CloudRain,
  Bug,
  ShoppingCart,
  Bell,
  Check,
  Trash2,
  MailOpen,
} from "lucide-react";
import { apiFetch, swrFetcher } from "@/lib/client/fetcher";
import {
  Button,
  Card,
  PageHeader,
  StatusPill,
  SourceBadge,
  Tabs,
  EmptyState,
  ErrorState,
  Skeleton,
  useToast,
} from "@/components/ui";

interface NotificationItem {
  _id: string;
  type: "weather" | "oversupply" | "disease" | "marketplace" | "directive" | "system";
  severity: "INFO" | "WARNING" | "CRITICAL";
  title: string;
  body: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
  source: string;
}

const FILTER_TABS = [
  { id: "all", label: "All" },
  { id: "weather", label: "Weather" },
  { id: "oversupply", label: "Oversupply" },
  { id: "disease", label: "Disease" },
  { id: "marketplace", label: "Marketplace" },
  { id: "directive", label: "Directives" },
];

export default function NotificationsPage() {
  const { pushToast } = useToast();
  const [typeFilter, setTypeFilter] = useState("all");

  const { data, isLoading, error, mutate } = useSWR<{
    unreadCount: number;
    notifications: NotificationItem[];
  }>(`/api/notifications?type=${encodeURIComponent(typeFilter)}`, swrFetcher);

  const notifications = data?.notifications || [];
  const unreadCount = data?.unreadCount || 0;

  const markRead = async (id: string, read: boolean) => {
    try {
      await apiFetch("/api/notifications/read", {
        method: "PATCH",
        body: JSON.stringify({ id, read }),
      });
      await mutate();
    } catch (err) {
      pushToast({
        title: "Update failed",
        description: err instanceof Error ? err.message : "Could not update notification.",
        tone: "danger",
      });
    }
  };

  const markAllRead = async () => {
    try {
      await apiFetch("/api/notifications/read", {
        method: "PATCH",
        body: JSON.stringify({ all: true }),
      });
      await mutate();
      pushToast({ title: "All notifications marked read.", tone: "success" });
    } catch (err) {
      pushToast({
        title: "Action failed",
        description: err instanceof Error ? err.message : "Could not mark all read.",
        tone: "danger",
      });
    }
  };

  const deleteNotification = async (id: string) => {
    try {
      await apiFetch("/api/notifications/read", {
        method: "PATCH",
        body: JSON.stringify({ id, deleted: true }),
      });
      await mutate();
      pushToast({ title: "Notification dismissed.", tone: "info" });
    } catch (err) {
      pushToast({
        title: "Delete failed",
        description: err instanceof Error ? err.message : "Could not dismiss notification.",
        tone: "danger",
      });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications & Alerts"
        description="Weather advisories, glut warnings, buyer offers, disease surveillance alerts, and DOA directives."
        badge={<StatusPill status={`${unreadCount} unread`} tone={unreadCount > 0 ? "warning" : "success"} />}
        actions={
          <Button
            variant="secondary"
            size="sm"
            disabled={unreadCount === 0}
            onClick={markAllRead}
            leftIcon={<Check className="w-4 h-4" aria-hidden="true" />}
          >
            Mark all read
          </Button>
        }
      />

      <Tabs value={typeFilter} onChange={setTypeFilter} options={FILTER_TABS} />

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-xl" />
          ))}
        </div>
      ) : error ? (
        <ErrorState
          title="Unable to load notifications"
          message={error.message}
          onRetry={() => mutate()}
        />
      ) : notifications.length === 0 ? (
        <EmptyState
          title="All caught up"
          description="No active alerts match the selected filter."
        />
      ) : (
        <div className="space-y-3">
          {notifications.map((item) => (
            <Card
              key={item._id}
              className={`flex flex-col sm:flex-row sm:items-start justify-between gap-4 ${
                !item.isRead ? "border-emerald-300 bg-emerald-50/20" : ""
              }`}
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <div
                  className={`w-9 h-9 rounded-lg shrink-0 flex items-center justify-center ${
                    item.type === "weather"
                      ? "bg-blue-50 text-blue-600"
                      : item.type === "oversupply"
                        ? "bg-amber-50 text-amber-600"
                        : item.type === "disease"
                          ? "bg-red-50 text-red-600"
                          : item.type === "marketplace"
                            ? "bg-emerald-50 text-emerald-600"
                            : "bg-slate-100 text-slate-700"
                  }`}
                >
                  {item.type === "weather" && <CloudRain className="w-4 h-4" aria-hidden="true" />}
                  {item.type === "oversupply" && <AlertTriangle className="w-4 h-4" aria-hidden="true" />}
                  {item.type === "disease" && <Bug className="w-4 h-4" aria-hidden="true" />}
                  {item.type === "marketplace" && <ShoppingCart className="w-4 h-4" aria-hidden="true" />}
                  {(item.type === "directive" || item.type === "system") && (
                    <Bell className="w-4 h-4" aria-hidden="true" />
                  )}
                </div>

                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-semibold text-sm text-slate-900">{item.title}</h2>
                    {!item.isRead && <StatusPill status="Unread" tone="info" />}
                    <SourceBadge
                      source={item.source || "system"}
                      asOfDate={item.createdAt}
                      verified={item.source !== "demo"}
                    />
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.body}</p>
                  {item.link && (
                    <Link
                      href={item.link}
                      className="inline-block text-xs font-medium text-emerald-700 hover:underline pt-0.5"
                    >
                      Open related section
                    </Link>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-start">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => markRead(item._id, !item.isRead)}
                  aria-label={item.isRead ? "Mark unread" : "Mark read"}
                  title={item.isRead ? "Mark unread" : "Mark read"}
                >
                  <MailOpen className="w-4 h-4 text-slate-600" aria-hidden="true" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => deleteNotification(item._id)}
                  aria-label="Dismiss notification"
                  title="Dismiss"
                >
                  <Trash2 className="w-4 h-4 text-status-dangerFg" aria-hidden="true" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
