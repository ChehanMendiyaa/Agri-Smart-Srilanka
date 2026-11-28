"use client";

import React from "react";
import Link from "next/link";
import useSWR from "swr";
import { Database, Users, RefreshCw, ArrowRight, Server, MapPinned, Sprout, Store } from "lucide-react";
import { swrFetcher } from "@/lib/client/fetcher";
import {
  Button,
  Card,
  StatCard,
  PageHeader,
  StatusPill,
  Skeleton,
  ErrorState,
} from "@/components/ui";

interface HealthResponse {
  checkedAt: string;
  mongodb: { status: "ok" | "error"; latencyMs: number | null };
  gemini: { configured: boolean; model: string | null };
  openMeteo: { status: "ok" | "error" };
  n8n: { webhookUrlConfigured: boolean; secretConfigured: boolean };
}

export default function AdminPage() {
  const { data: health, error, isLoading, mutate } = useSWR<HealthResponse>(
    "/api/admin/health",
    swrFetcher
  );
  const { data: datasets } = useSWR<{
    crops: unknown[];
    districts: unknown[];
    markets: unknown[];
  }>("/api/admin/datasets", swrFetcher);

  const { data: pipeline } = useSWR<{
    sources: Array<{ id: string; name: string; freshness: "green" | "amber" | "red"; ingestMode: string }>;
    pendingQuarantine: unknown[];
    runs: Array<{ status: string; pipeline: string; startedAt: string }>;
  }>("/api/admin/pipeline", swrFetcher);

  const services = health
    ? [
        {
          name: "MongoDB Atlas / Local DB",
          status: health.mongodb.status === "ok" ? "Connected" : "Error",
          tone: health.mongodb.status === "ok" ? ("success" as const) : ("danger" as const),
          meta:
            health.mongodb.latencyMs !== null ? `${health.mongodb.latencyMs} ms` : "Unreachable",
        },
        {
          name: "Google Gemini Vision",
          status: health.gemini.configured ? "Key Configured" : "Missing API Key",
          tone: health.gemini.configured ? ("success" as const) : ("warning" as const),
          meta: health.gemini.model || "GEMINI_MODEL unset",
        },
        {
          name: "Open-Meteo Weather API",
          status: health.openMeteo.status === "ok" ? "Reachable" : "Offline",
          tone: health.openMeteo.status === "ok" ? ("success" as const) : ("warning" as const),
          meta: "Live forecast feed",
        },
        {
          name: "n8n Webhook Secret & Outbound URL",
          status: health.n8n.secretConfigured ? "Secret Configured" : "Secret Missing/Short",
          tone: health.n8n.secretConfigured ? ("success" as const) : ("warning" as const),
          meta: health.n8n.webhookUrlConfigured ? "Outbound URL set" : "Inbound only",
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      <PageHeader
        variant="photo"
        title="System Administration Console"
        description="Live infrastructure health checks, dataset management, and user access control."
        actions={
          <Button
            variant="secondary"
            size="sm"
            onClick={() => mutate()}
            leftIcon={<RefreshCw className="w-4 h-4" aria-hidden="true" />}
          >
            Re-check Health
          </Button>
        }
      />

      {isLoading ? (
        <Skeleton className="h-64 w-full rounded-xl" />
      ) : error || !health ? (
        <ErrorState
          title="Health check failed"
          message={error?.message}
          onRetry={() => mutate()}
        />
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <StatCard
              tone="green"
              icon={<Server aria-hidden="true" />}
              label="MongoDB"
              value={health.mongodb.status === "ok" ? "Online" : "Error"}
              hint={
                health.mongodb.latencyMs !== null
                  ? `${health.mongodb.latencyMs} ms ping`
                  : "Check connection"
              }
            />
            <StatCard
              tone="blue"
              icon={<MapPinned aria-hidden="true" />}
              label="Districts"
              value={datasets?.districts?.length ?? "—"}
              hint="Active in DB"
            />
            <StatCard tone="amber" icon={<Sprout aria-hidden="true" />} label="Crops" value={datasets?.crops?.length ?? "—"} hint="Active in DB" />
            <StatCard
              tone="violet"
              icon={<Store aria-hidden="true" />}
              label="Markets"
              value={datasets?.markets?.length ?? "—"}
              hint="Economic centres"
            />
          </div>

          <Card padding="none" className="overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h2 className="font-semibold text-base text-slate-900">Service Health Probes</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Checked at {new Date(health.checkedAt).toLocaleString("en-LK")}
                </p>
              </div>
            </div>

            <div className="divide-y divide-slate-100">
              {services.map((svc) => (
                <div key={svc.name} className="px-5 py-3.5 flex items-center justify-between gap-4 text-xs">
                  <span className="font-medium text-slate-900">{svc.name}</span>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="hidden sm:inline text-slate-500 font-mono">{svc.meta}</span>
                    <StatusPill status={svc.status} tone={svc.tone} />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {pipeline && (
            <Card className="space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <h2 className="font-semibold text-base text-slate-900">
                    Real-Data Pipeline Governance
                  </h2>
                  <p className="text-xs text-slate-500">
                    Registered external sources, SLA freshness status, and quarantined anomaly queue
                  </p>
                </div>
                <Link href="/admin/datasets?tab=pipeline" className="text-xs font-medium text-emerald-700 hover:underline inline-flex items-center gap-1">
                  <span>Open Pipeline Console</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200">
                  <span className="text-emerald-800 block">Fresh (Green)</span>
                  <span className="text-lg font-bold text-emerald-900">
                    {pipeline.sources.filter((s) => s.freshness === "green").length}
                  </span>
                </div>
                <div className="p-3 rounded-lg bg-amber-50 border border-amber-200">
                  <span className="text-amber-800 block">Manual / Aging (Amber)</span>
                  <span className="text-lg font-bold text-amber-900">
                    {pipeline.sources.filter((s) => s.freshness === "amber").length}
                  </span>
                </div>
                <div className="p-3 rounded-lg bg-red-50 border border-red-200">
                  <span className="text-red-800 block">Stale / Failed (Red)</span>
                  <span className="text-lg font-bold text-red-900">
                    {pipeline.sources.filter((s) => s.freshness === "red").length}
                  </span>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <span className="text-slate-600 block">Quarantined Rows</span>
                  <span className="text-lg font-bold text-slate-900">
                    {pipeline.pendingQuarantine.length}
                  </span>
                </div>
              </div>
            </Card>
          )}
        </>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link
          href="/admin/datasets"
          className="card flex items-center justify-between gap-4 hover:border-violet-300 transition-colors"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-lg bg-violet-50 text-violet-600 flex items-center justify-center shrink-0">
              <Database className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-semibold text-sm text-slate-900">Manage Datasets & CSV Import</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Edit crops, districts, markets, or import market prices
              </p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
        </Link>

        <Link
          href="/admin/users"
          className="card flex items-center justify-between gap-4 hover:border-violet-300 transition-colors"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-lg bg-violet-50 text-violet-600 flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-semibold text-sm text-slate-900">Manage Users & Roles</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Create accounts, deactivate access, reset passwords
              </p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
