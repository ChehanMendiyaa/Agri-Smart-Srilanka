"use client";

import React from "react";
import Link from "next/link";
import { Database, Users, CheckCircle2, ArrowRight } from "lucide-react";

const SERVICES = [
  { name: "Next.js Edge Runtime", status: "Operational (99.98%)", latency: "24ms" },
  { name: "Google Gemini AI Engine", status: "Online", latency: "380ms" },
  { name: "Open-Meteo Weather API", status: "Connected", latency: "65ms" },
  { name: "MongoDB Atlas Cluster", status: "Ready", latency: "42ms" },
  { name: "n8n Webhook Gateway", status: "Listening", latency: "12ms" },
  { name: "HARTI Market Price Feed", status: "Synced", latency: "18ms" },
];

export default function AdminPage() {
  return (
    <div className="space-y-6">
      <div className="card border-l-4 border-l-violet-600">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          System Administration Console
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Monitor API gateways, agro-ecological datasets, and platform user roles.
        </p>
      </div>

      {/* 4 Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="stat-card">
          <span className="stat-label">System Status</span>
          <div className="text-lg font-semibold text-emerald-700 flex items-center gap-1.5 mt-0.5">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Healthy</span>
          </div>
          <span className="text-xs text-slate-500">All services online</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Districts Synced</span>
          <span className="stat-value text-xl">25 / 25</span>
          <span className="text-xs text-emerald-600 font-medium">100% coverage</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">DOA Crop Rules</span>
          <span className="stat-value text-xl">14 Active</span>
          <span className="text-xs text-slate-500">Suitability matrices</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">API Telemetry</span>
          <span className="stat-value text-xl text-violet-700">148.2k</span>
          <span className="text-xs text-slate-500">Requests / day</span>
        </div>
      </div>

      {/* Services */}
      <div className="card p-0 overflow-hidden">
        <div className="p-5 border-b border-slate-100">
          <h2 className="font-semibold text-base text-slate-900">Service Health</h2>
          <p className="text-xs text-slate-500 mt-0.5">External APIs, models, and database status</p>
        </div>

        <div className="divide-y divide-slate-100">
          {SERVICES.map((svc, i) => (
            <div key={i} className="px-5 py-3.5 flex items-center justify-between gap-4 text-xs">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                <span className="font-medium text-slate-900 truncate">{svc.name}</span>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="hidden sm:inline text-slate-400 font-mono">{svc.latency}</span>
                <span className="badge bg-emerald-50 text-emerald-700">{svc.status}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Access */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link
          href="/admin/datasets"
          className="card flex items-center justify-between gap-4 hover:border-violet-300 transition-colors"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-lg bg-violet-50 text-violet-600 flex items-center justify-center shrink-0">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-sm text-slate-900">Manage Datasets</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                25 districts, agro-zones, and crop rules
              </p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
        </Link>

        <Link
          href="/admin/users"
          className="card flex items-center justify-between gap-4 hover:border-violet-300 transition-colors"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-sm text-slate-900">Manage Users & Roles</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Farmers, officers, buyers, and admins
              </p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
        </Link>
      </div>
    </div>
  );
}
