"use client";

import React from "react";
import useSWR from "swr";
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

export default function GovernmentClimateMonitoringPage() {
  const { data, error, isLoading, mutate } = useSWR<{
    climateWatches: ClimateWatchItem[];
  }>("/api/government/overview", swrFetcher);

  const watches = data?.climateWatches || [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Climate & Weather Watches"
        description="Live district weather summaries derived from cached Open-Meteo forecasts in WeatherCache."
        badge={<StatusPill status={`${watches.length} Cached Districts`} tone="info" />}
      />

      {isLoading ? (
        <Skeleton className="h-80 w-full rounded-xl" />
      ) : error ? (
        <ErrorState title="Could not load climate watches" message={error.message} onRetry={() => mutate()} />
      ) : (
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
      )}
    </div>
  );
}
