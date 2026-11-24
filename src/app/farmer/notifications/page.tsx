"use client";

import React, { useState } from "react";
import { AlertTriangle, CloudRain, Bug, ShoppingCart, CheckCircle2, Trash2 } from "lucide-react";

interface NotificationItem {
  id: string;
  type: "weather" | "oversupply" | "disease" | "buyer";
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([
    {
      id: "n-1",
      type: "weather",
      title: "Inter-Monsoonal Rainfall Advisory (Nuwara Eliya)",
      message:
        "Department of Meteorology forecasts 45mm rainfall in Sita Eliya/Kandapola over the next 48 hours. Ensure field drainage ditches are clear.",
      timestamp: "10 mins ago",
      isRead: false,
    },
    {
      id: "n-2",
      type: "oversupply",
      title: "National Carrot Glut Warning",
      message:
        "Projected supply at Dambulla DEC exceeds demand by +24%. Consider staggered harvesting or rotating part of your plot to Pole Beans.",
      timestamp: "2 hours ago",
      isRead: false,
    },
    {
      id: "n-3",
      type: "disease",
      title: "Late Blight Advisory (WU1 Zone)",
      message:
        "High humidity (>88%) recorded. Sita Eliya Research Station advises prophylactic monitoring on potato beds.",
      timestamp: "Yesterday",
      isRead: true,
    },
    {
      id: "n-4",
      type: "buyer",
      title: "Cargills Quality Agrifoods Viewed Your Harvest",
      message:
        "Procurement officer Rohan Dissanayake requested a quotation for your 8,500 kg Grade A Carrot batch.",
      timestamp: "2 days ago",
      isRead: true,
    },
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Notifications & Alerts
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Weather warnings, market glut alerts, and buyer inquiries.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setNotifications(notifications.map((n) => ({ ...n, isRead: true })))}
            className="btn-secondary text-xs py-2 px-3"
          >
            Mark all read
          </button>
          <button
            type="button"
            onClick={() => setNotifications([])}
            className="btn-ghost text-slate-500 hover:text-red-600"
            aria-label="Clear notifications"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {notifications.length === 0 ? (
          <div className="card py-12 text-center">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
            <div className="font-medium text-sm text-slate-900">All caught up</div>
            <p className="text-xs text-slate-500 mt-1">No active alerts at this time.</p>
          </div>
        ) : (
          notifications.map((item) => (
            <div
              key={item.id}
              className={`card flex items-start gap-4 ${
                !item.isRead ? "border-emerald-300 bg-emerald-50/20" : ""
              }`}
            >
              <div
                className={`w-9 h-9 rounded-lg shrink-0 flex items-center justify-center ${
                  item.type === "weather"
                    ? "bg-blue-50 text-blue-600"
                    : item.type === "oversupply"
                    ? "bg-amber-50 text-amber-600"
                    : item.type === "disease"
                    ? "bg-red-50 text-red-600"
                    : "bg-emerald-50 text-emerald-600"
                }`}
              >
                {item.type === "weather" && <CloudRain className="w-4 h-4" />}
                {item.type === "oversupply" && <AlertTriangle className="w-4 h-4" />}
                {item.type === "disease" && <Bug className="w-4 h-4" />}
                {item.type === "buyer" && <ShoppingCart className="w-4 h-4" />}
              </div>

              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <h2 className="font-semibold text-sm text-slate-900">{item.title}</h2>
                  <span className="text-xs text-slate-400 shrink-0">{item.timestamp}</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{item.message}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
