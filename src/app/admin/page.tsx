"use client";

import React from "react";
import Link from "next/link";
import { Database, Users, CheckCircle2, ArrowRight } from "lucide-react";

const SERVICES = [
  { name: "Next.js application", status: "Demo build", latency: "—" },
  { name: "Google Gemini image analysis", status: "Key required", latency: "—" },
  { name: "Weather provider", status: "Not verified", latency: "—" },
  { name: "MongoDB Atlas persistence", status: "CRUD not connected", latency: "—" },
  { name: "n8n notifications", status: "Not dispatching", latency: "—" },
  { name: "HARTI market price feed", status: "Not connected", latency: "—" },
];

export default function AdminPage() {
  return (
    <div className="space-y-6">
      <div className="card border-l-4 border-l-violet-600">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          System Administration Console
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Configuration preview. This screen does not probe live service health or manage production data.
        </p>
      </div>

      <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
        <strong>DEMO ADMIN CONSOLE.</strong> Values and service states are illustrative. This application does not authenticate with or control Sri Lankan government systems.
      </div>

      {/* 4 Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="stat-card">
          <span className="stat-label">System Status</span>
          <div className="text-lg font-semibold text-emerald-700 flex items-center gap-1.5 mt-0.5">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Demo build</span>
          </div>
          <span className="text-xs text-slate-500">Integrations not verified</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Districts Synced</span>
          <span className="stat-value text-xl">25 / 25</span>
          <span className="text-xs text-slate-500 font-medium">Sample directory entries</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">DOA Crop Rules</span>
          <span className="stat-value text-xl">0 Verified</span>
          <span className="text-xs text-slate-500">Rules require review</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">API Telemetry</span>
          <span className="stat-value text-xl text-violet-700">—</span>
          <span className="text-xs text-slate-500">Telemetry not connected</span>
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
                <span className="w-2 h-2 rounded-full bg-slate-300 shrink-0" />
                <span className="font-medium text-slate-900 truncate">{svc.name}</span>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="hidden sm:inline text-slate-400 font-mono">{svc.latency}</span>
                <span className="badge bg-slate-100 text-slate-600">{svc.status}</span>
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
