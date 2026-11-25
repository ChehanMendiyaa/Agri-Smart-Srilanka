"use client";

import React from "react";
import useSWR from "swr";
import { Bug, ExternalLink } from "lucide-react";
import { swrFetcher } from "@/lib/client/fetcher";
import { SriLankaMap } from "@/components/maps/SriLankaMap";
import {
  Card,
  PageHeader,
  StatusPill,
  SourceBadge,
  EmptyState,
  ErrorState,
  Skeleton,
} from "@/components/ui";

interface ClimateWatchItem {
  districtId: string;
  districtName: string;
  severity: string;
  title: string;
  description: string;
  weeklyRainMm: number;
  fetchedAt: string;
  source: string;
}

interface DiseaseRiskItem {
  districtId: string;
  districtName: string;
  cropName: string;
  diseaseRuleId: string;
  diseaseName: string;
  riskScore: number;
  riskLevel: "Low" | "Moderate" | "High";
  drivers: string[];
  citationTitle: string;
  citationUrl: string;
}

export default function GovernmentClimateMonitoringPage() {
  const { data, error, isLoading, mutate } = useSWR<{
    climateWatches: ClimateWatchItem[];
  }>("/api/government/overview", swrFetcher);

  const { data: riskData } = useSWR<{ items: DiseaseRiskItem[] }>(
    "/api/disease-risk",
    swrFetcher
  );

  const watches = data?.climateWatches || [];
  const highRisks = (riskData?.items || []).filter((r) => r.riskLevel === "High").slice(0, 8);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Climate & Weather Watches"
        description="Live district weather summaries derived from cached Open-Meteo forecasts and ERA5 historical climatology."
        badge={<StatusPill status={`${watches.length} Cached Districts`} tone="info" />}
      />

      {isLoading ? (
        <Skeleton className="h-80 w-full rounded-xl" />
      ) : error ? (
        <ErrorState title="Could not load climate watches" message={error.message} onRetry={() => mutate()} />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <Card className="lg:col-span-7 space-y-3">
              <div>
                <h2 className="font-semibold text-base text-slate-900">Sri Lanka District Reference Map</h2>
                <p className="text-xs text-slate-500">Click a district marker to inspect zone profile</p>
              </div>
              <SriLankaMap className="h-[360px] w-full" />
            </Card>

            <div className="lg:col-span-5 space-y-3">
              <h2 className="font-semibold text-base text-slate-900">
                Active WeatherCache Watches ({watches.length})
              </h2>

              {watches.length === 0 ? (
                <EmptyState
                  title="No cached district weather yet"
                  description="WeatherCache populates automatically whenever a district forecast is queried on /farmer/weather."
                />
              ) : (
                watches.map((w) => (
                  <Card key={w.districtId} className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-sm text-slate-900">{w.districtName}</span>
                      <StatusPill status={w.severity} />
                    </div>
                    <div className="text-xs font-medium text-slate-800">{w.title}</div>
                    <p className="text-xs text-slate-600">{w.description}</p>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-xs font-semibold text-blue-700">
                        7-day rain: {w.weeklyRainMm} mm
                      </span>
                      <SourceBadge source={w.source} asOfDate={w.fetchedAt} />
                    </div>
                  </Card>
                ))
              )}
            </div>
          </div>

          {highRisks.length > 0 && (
            <Card className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-semibold text-base text-slate-900 flex items-center gap-2">
                    <Bug className="w-4 h-4 text-red-600" aria-hidden="true" />
                    <span>High Weather-Driven Disease Alerts (Rule-Based DOA)</span>
                  </h2>
                  <p className="text-xs text-slate-500">
                    Districts where current moisture/temperature profiles cross cited DOA thresholds. Rule-based, not statistically validated.
                  </p>
                </div>
                <StatusPill status={`${highRisks.length} High Risk`} tone="danger" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                {highRisks.map((r) => (
                  <div
                    key={`${r.districtId}-${r.diseaseRuleId}`}
                    className="p-3 rounded-lg bg-status-dangerBg/40 border border-status-dangerBorder space-y-1.5"
                  >
                    <div className="font-semibold text-xs text-slate-900">
                      {r.districtName} · {r.diseaseName}
                    </div>
                    <div className="text-2xs text-slate-600">
                      {r.cropName} · Score {r.riskScore}/100
                    </div>
                    <a
                      href={r.citationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-2xs text-emerald-700 hover:underline"
                    >
                      <span>{r.citationTitle}</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
