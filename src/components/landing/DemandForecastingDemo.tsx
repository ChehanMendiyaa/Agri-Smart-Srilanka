"use client";

import React, { useState } from "react";
import Link from "next/link";
import useSWR from "swr";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";
import { swrFetcher } from "@/lib/client/fetcher";
import { useLanguage } from "@/components/shared/LanguageContext";
import {
  CHART_COLORS,
  CHART_TOOLTIP_STYLE,
  ChartCard,
  EmptyState,
  ErrorState,
  Skeleton,
  SourceBadge,
  StatCard,
} from "@/components/ui";
import { formatNumberIntl, getLocale } from "@/lib/shared/formatters";
import type {
  DemandSupplyForecast,
  NationalForecastSummary,
} from "@/lib/server/services/demandForecastingService";

interface PublicOverviewForecastPayload {
  asOfDate: string;
  dataStatus: string;
  summary: NationalForecastSummary;
  cropForecasts: DemandSupplyForecast[];
}

export function DemandForecastingDemo() {
  const { t, language } = useLanguage();
  const locale = getLocale(language);

  const { data, error, isLoading, mutate } = useSWR<PublicOverviewForecastPayload>(
    "/api/public/overview",
    swrFetcher
  );

  const summary = data?.summary;
  const cropForecasts = data?.cropForecasts || [];
  const [selectedCropId, setSelectedCropId] = useState<string>("");

  const selectedCrop =
    cropForecasts.find((c) => c.cropId === selectedCropId) || cropForecasts[0] || null;

  const comparisonData = cropForecasts.slice(0, 7).map((c) => ({
    name: c.cropName.split(" ")[0],
    Demand: c.baselineDemandMT,
    Supply: c.totalProjectedSupplyMT,
  }));

  return (
    <section id="national-demand" className="section border-b border-slate-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="section-header mb-0 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="section-title">{t.nav.forecasting}</h2>
            <p className="section-subtitle">
              National supply and demand baseline combined with registered farm cultivations across Sri Lanka.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <SourceBadge
              source={selectedCrop?.baselineSource || "Agrarian Database"}
              asOfDate={selectedCrop?.baselineAsOf || data?.asOfDate}
              locale={locale}
            />
            <Link href="/login" className="btn-secondary text-xs py-1.5 px-3">
              {t.auth.signInTab}
            </Link>
          </div>
        </div>

        {error ? (
          <ErrorState
            message={error.message}
            onRetry={() => void mutate()}
            retryLabel={t.common.retry}
          />
        ) : isLoading || !summary ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-24 w-full" />
              ))}
            </div>
            <Skeleton className="h-72 w-full" />
          </div>
        ) : cropForecasts.length === 0 ? (
          <EmptyState title={t.nav.forecasting} description={t.common.notEnoughData} />
        ) : (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard label="Season" value={summary.season} hint="25 districts" />
              <StatCard
                label="Registered Area"
                value={`${formatNumberIntl(summary.totalRegisteredAcres, language, 1)} ac`}
                hint="Active farm plots"
              />
              <StatCard
                label="Self-Sufficiency"
                value={`${formatNumberIntl(summary.nationalSelfSufficiencyRate, language, 0)}%`}
                trend={{ label: "Projected", tone: "success" }}
                hint="Supply vs demand"
              />
              <StatCard
                label="Active Alerts"
                value={formatNumberIntl(
                  summary.criticalShortageCrops.length + summary.criticalOversupplyCrops.length,
                  language,
                  0
                )}
                trend={{ label: "Flagged", tone: "warning" }}
                hint="Shortage & oversupply"
              />
            </div>

            <ChartCard
              title="National Demand vs. Projected Supply (MT)"
              description="Baseline production plus registered cultivations compared with estimated domestic demand"
              accessibleSummary={`Comparison across ${comparisonData.length} key crops in metric tonnes.`}
              headerAction={
                <SourceBadge
                  source={data?.dataStatus || "Database"}
                  asOfDate={data?.asOfDate}
                  locale={locale}
                />
              }
            >
              <div className="w-full h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={comparisonData} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="name" stroke="#475569" fontSize={12} tickLine={false} />
                    <YAxis stroke="#475569" fontSize={12} tickLine={false} unit=" MT" width={68} />
                    <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                    <Legend wrapperStyle={{ fontSize: "12px" }} />
                    <Bar
                      dataKey="Demand"
                      name="Demand (MT)"
                      fill={CHART_COLORS.primary}
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar
                      dataKey="Supply"
                      name="Projected Supply (MT)"
                      fill={CHART_COLORS.secondary}
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>

            {selectedCrop && (
              <ChartCard
                title={`12-Month Trajectory: ${selectedCrop.cropName}`}
                description="Seasonal demand curve compared with baseline and registered farmer supply (MT)"
                accessibleSummary={`12 month supply and demand trend for ${selectedCrop.cropName}.`}
                headerAction={
                  <select
                    aria-label="Select crop forecast"
                    value={selectedCrop.cropId}
                    onChange={(e) => setSelectedCropId(e.target.value)}
                    className="select sm:w-64"
                  >
                    {cropForecasts.map((c) => (
                      <option key={c.cropId} value={c.cropId}>
                        {c.cropName} ({c.status})
                      </option>
                    ))}
                  </select>
                }
                footer={selectedCrop.recommendation}
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                  <div className="lg:col-span-8 h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart
                        data={selectedCrop.monthlyTrend}
                        margin={{ top: 5, right: 15, left: 0, bottom: 5 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                        <XAxis dataKey="month" stroke="#475569" fontSize={11} />
                        <YAxis stroke="#475569" fontSize={11} unit=" MT" width={66} />
                        <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                        <Legend wrapperStyle={{ fontSize: "11px" }} />
                        <Line
                          type="monotone"
                          dataKey="demandMT"
                          name="Demand (MT)"
                          stroke={CHART_COLORS.primary}
                          strokeWidth={2}
                          dot={false}
                        />
                        <Line
                          type="monotone"
                          dataKey="baselineSupplyMT"
                          name="Baseline Supply (MT)"
                          stroke={CHART_COLORS.slate}
                          strokeWidth={2}
                          strokeDasharray="4 4"
                          dot={false}
                        />
                        <Line
                          type="monotone"
                          dataKey="registeredSupplyMT"
                          name="Registered Supply (MT)"
                          stroke={CHART_COLORS.amber}
                          strokeWidth={2}
                          dot={false}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="lg:col-span-4 p-4 rounded-lg bg-slate-50 border border-slate-200/80 space-y-3 text-xs">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-200/80">
                      <span className="text-slate-600 font-medium">Status</span>
                      <span
                        className={`badge ${
                          selectedCrop.status.includes("Glut") ||
                          selectedCrop.status.includes("Oversupply")
                            ? "bg-red-50 text-red-700"
                            : selectedCrop.status.includes("Shortage")
                              ? "bg-amber-50 text-amber-700"
                              : "bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        {selectedCrop.status}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Latest Wholesale</span>
                      <span className="font-semibold text-slate-900">
                        {selectedCrop.latestWholesalePriceLKR === null
                          ? t.common.unverified
                          : `Rs. ${formatNumberIntl(selectedCrop.latestWholesalePriceLKR, language, 0)}/kg`}
                      </span>
                    </div>
                    <div className="pt-2 border-t border-slate-200/80 space-y-1">
                      <span className="font-medium text-slate-900 block">Top Districts</span>
                      {selectedCrop.topProducingDistricts.slice(0, 4).map((d, i) => (
                        <div key={i} className="flex justify-between text-slate-700">
                          <span>{d.district}</span>
                          <span className="font-medium text-slate-900">
                            {formatNumberIntl(d.volumeMT, language, 1)} MT
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </ChartCard>
            )}
          </>
        )}
      </div>
    </section>
  );
}
