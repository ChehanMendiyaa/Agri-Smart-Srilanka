"use client";

import React from "react";
import Link from "next/link";
import {
  Layers,
  Database,
  Users,
  Server,
  Activity,
  ShieldAlert,
  CheckCircle2,
  Cpu,
  Globe,
  ArrowRight,
} from "lucide-react";

export default function AdminPage() {
  const systemServices = [
    { name: "Vercel Serverless Edge Runtime", status: "Operational (99.98%)", latency: "24ms" },
    { name: "Google Gemini 1.5/Flash AI Engine", status: "Online & Ready", latency: "380ms" },
    { name: "Open-Meteo High-Resolution Weather API", status: "Active Feeds Connected", latency: "65ms" },
    { name: "MongoDB Atlas Geospatial Cluster", status: "Active (M0/M10 Ready)", latency: "42ms" },
    { name: "n8n Automation Webhook Sentinel", status: "Listening (Port 5678)", latency: "12ms" },
    { name: "Hector Kobbekaduwa ARTI Market Prices", status: "Synchronized", latency: "18ms" },
  ];

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-purple-950 via-slate-900 to-purple-900 text-white rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-800/80 border border-purple-700 text-xs font-bold text-purple-200 mb-2">
            <Layers className="w-3.5 h-3.5" />
            <span>National Digital Agrarian Infrastructure</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            System Administration & Health Console
          </h1>
          <p className="text-purple-100/90 text-xs sm:text-sm mt-1 max-w-xl">
            Monitor API gateways, database indexes, agro-ecological matrix rules, and platform security logs.
          </p>
        </div>
      </div>

      {/* 4 Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            System Status
          </span>
          <div className="text-xl font-black text-emerald-800 mt-1 flex items-center gap-1.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span>All Healthy</span>
          </div>
          <span className="text-[10px] text-slate-500">Zero Critical Faults</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            25 Districts Synchronized
          </span>
          <div className="text-xl font-black text-slate-900 mt-1">100%</div>
          <span className="text-[10px] text-emerald-700 font-semibold">Agro-Ecological Boundaries</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            DOA Crop Rules Engine
          </span>
          <div className="text-xl font-black text-slate-900 mt-1">14 Verified</div>
          <span className="text-[10px] text-blue-700 font-semibold">Agronomic Matrices Active</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            Daily API Telemetry
          </span>
          <div className="text-xl font-black text-purple-900 mt-1">148.2k</div>
          <span className="text-[10px] text-purple-700 font-semibold">Requests Serviced</span>
        </div>
      </div>

      {/* Services Health List */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="font-extrabold text-base text-slate-900">
              National Infrastructure & Integration Gateways
            </h3>
            <p className="text-xs text-slate-500">
              Live status of external APIs, AI foundation models, and database shards
            </p>
          </div>
        </div>

        <div className="divide-y divide-slate-100 text-xs">
          {systemServices.map((svc, i) => (
            <div key={i} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
              <div className="flex items-center gap-3">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span className="font-bold text-slate-900">{svc.name}</span>
              </div>
              <div className="flex items-center gap-6">
                <span className="text-slate-500 font-mono text-[11px]">{svc.latency}</span>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                  {svc.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Access to Dataset Management */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <Link
          href="/admin/datasets"
          className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs hover:shadow-md transition-all flex items-center justify-between group"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-800 flex items-center justify-center font-bold">
              <Database className="w-6 h-6 text-purple-700" />
            </div>
            <div>
              <h4 className="font-extrabold text-slate-900 text-sm group-hover:text-purple-800 transition-colors">
                Manage Agricultural Datasets
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Inspect and update 25 districts, agro-zones, and DOA crop rules
              </p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 group-hover:text-purple-800 transition-all" />
        </Link>

        <Link
          href="/admin/users"
          className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs hover:shadow-md transition-all flex items-center justify-between group"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-800 flex items-center justify-center font-bold">
              <Users className="w-6 h-6 text-indigo-700" />
            </div>
            <div>
              <h4 className="font-extrabold text-slate-900 text-sm group-hover:text-indigo-800 transition-colors">
                Manage Users & Role Permissions
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Audit registered farmers, agricultural officers, and commercial buyers
              </p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 group-hover:text-indigo-800 transition-all" />
        </Link>
      </div>
    </div>
  );
}
