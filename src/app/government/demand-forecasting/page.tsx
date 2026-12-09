"use client";

import React, { useState } from "react";
import useSWR from "swr";
import { Download } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { swrFetcher } from "@/lib/client/fetcher";
import { downloadCsv } from "@/lib/client/csv";
import { useLanguage } from "@/components/shared/LanguageContext";
import {
  Button,
  PageHeader,
  StatusPill,
  SourceBadge,
  ChartCard,
  CHART_TOOLTIP_STYLE,
  DataTable,
  Select,
  Skeleton,
  ErrorState,
  EmptyState,
  type ColumnDef,
} from "@/components/ui";

interface CropForecastRow {
  cropId: string;
  cropName: string;
  category: string;
  baselineDemandMT: number;
  baselineSupplyMT: number;
  registeredSupplyMT: number;
  totalProjectedSupplyMT: number;
  gapMT: number;
  gapPercentage: number;
  status: string;
  baselineSource: string;
  baselineAsOf: string;
  productionStatVerified?: boolean;
  verifiedYieldKgPerHa?: number | null;
  demandBaselineVerified?: boolean;
  unverifiedNotes?: string[];
  recommendation: string;
}

export default function GovernmentDemandForecastingPage() {
  const { t } = useLanguage();
  const copy = t.governmentDemandForecasting;
  const [filterCategory, setFilterCategory] = useState("ALL");

  const { data, error, isLoading, mutate } = useSWR<{
    season: string;
    dataCoverage: string;
    cropForecasts: CropForecastRow[];
  }>("/api/forecast/national", swrFetcher);

  const cropForecasts = data?.cropForecasts || [];
  const filtered = cropForecasts.filter((c) =>
    filterCategory === "ALL" ? true : c.category === filterCategory
  );

  const chartData = filtered.map((c) => ({
    name: c.cropName.split(" ")[0],
    [copy.baselineDemand]: c.baselineDemandMT,
    [copy.baselineSupply]: c.baselineSupplyMT,
    [copy.registeredSupply]: c.registeredSupplyMT,
  }));

  const handleExport = () => {
    downloadCsv(
      `agrismart-demand-forecast-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        copy.crop,
        copy.category,
        `${copy.baselineDemand} (MT)`,
        `${copy.baselineSupply} (MT)`,
        `${copy.registeredSupply} (MT)`,
        `${copy.totalProjectedSupply} (MT)`,
        `${copy.gap} (%)`,
        copy.outlook,
        copy.sourceVerification,
        copy.asOf,
      ],
      filtered.map((r) => [
        r.cropName,
        r.category,
        r.baselineDemandMT,
        r.baselineSupplyMT,
        r.registeredSupplyMT,
        r.totalProjectedSupplyMT,
        r.gapPercentage,
        r.status,
        r.baselineSource,
        r.baselineAsOf,
      ])
    );
  };

  const columns: ColumnDef<CropForecastRow>[] = [
    {
      key: "cropName",
      header: copy.crop,
      render: (r) => <span className="font-medium text-slate-900">{r.cropName}</span>,
    },
    {
      key: "demand",
      header: copy.baselineDemand,
      align: "right",
      render: (r) => <span>{r.baselineDemandMT.toLocaleString()} MT</span>,
    },
    {
      key: "baseline",
      header: copy.baselineSupply,
      align: "right",
      render: (r) => <span>{r.baselineSupplyMT.toLocaleString()} MT</span>,
    },
    {
      key: "registered",
      header: copy.registeredSupply,
      align: "right",
      render: (r) => (
        <span className="font-semibold text-blue-700">{r.registeredSupplyMT.toLocaleString()} MT</span>
      ),
    },
    {
      key: "status",
      header: copy.outlook,
      render: (r) => <StatusPill status={`${r.status} (${r.gapPercentage > 0 ? "+" : ""}${r.gapPercentage}%)`} />,
    },
    {
      key: "source",
      header: copy.sourceVerification,
      render: (r) => (
        <div className="space-y-1">
          <SourceBadge
            source={
              r.productionStatVerified
                ? r.verifiedYieldKgPerHa
                  ? `${r.baselineSource} (${r.verifiedYieldKgPerHa} kg/ha)`
                  : r.baselineSource
                : t.common.unverified
            }
            asOfDate={r.baselineAsOf}
            verified={Boolean(r.productionStatVerified && r.demandBaselineVerified)}
          />
          {r.unverifiedNotes?.map((note) => (
            <div key={note} className="text-2xs text-amber-700">
              {note.includes("production baseline") ? copy.productionBaselineUnverified : copy.consumptionBaselineUnverified}
            </div>
          ))}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={copy.title}
        description={
          copy.dataCoverage
        }
        badge={data ? <StatusPill status={data.season} tone="info" /> : undefined}
        actions={
          <Button
            onClick={handleExport}
            disabled={filtered.length === 0}
            leftIcon={<Download className="w-4 h-4" aria-hidden="true" />}
          >
            {copy.exportCsv}
          </Button>
        }
      />

      {isLoading ? (
        <Skeleton className="h-80 w-full rounded-xl" />
      ) : error ? (
        <ErrorState
          title="Could not load national forecast"
          message={error.message}
          onRetry={() => mutate()}
        />
      ) : (
        <>
          <ChartCard
            title={copy.chartTitle}
            description={copy.chartDescription}
            headerAction={
              <Select
                aria-label={copy.filterCategory}
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="sm:w-56"
              >
                <option value="ALL">{copy.allCategories}</option>
                <option value="Paddy">{copy.paddyRice}</option>
                <option value="Up-Country Vegetable">{copy.upCountryVegetables}</option>
                <option value="Low-Country Vegetable">{copy.lowCountryVegetables}</option>
                <option value="Grain & Legume">{copy.grainsLegumes}</option>
              </Select>
            }
          >
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
                  <XAxis dataKey="name" stroke="var(--chart-neutral)" fontSize={11} />
                  <YAxis stroke="var(--chart-neutral)" fontSize={11} />
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                  <Legend wrapperStyle={{ fontSize: "12px" }} />
                  <Bar dataKey={copy.baselineDemand} name={`${copy.baselineDemand} (MT)`} fill="var(--chart-secondary)" radius={[4, 4, 0, 0]} />
                  <Bar
                    dataKey={copy.baselineSupply}
                    name={`${copy.baselineSupply} (MT)`}
                    stackId="sup"
                    fill="var(--chart-primary)"
                  />
                  <Bar
                    dataKey={copy.registeredSupply}
                    name={`${copy.registeredSupply} (MT)`}
                    stackId="sup"
                    fill="var(--chart-tertiary)"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          {filtered.length === 0 ? (
            <EmptyState
              title={copy.noCropsTitle}
              description={copy.noCropsDescription}
            />
          ) : (
            <DataTable<CropForecastRow>
              data={filtered}
              columns={columns}
              rowKey={(r) => r.cropId}
            />
          )}
        </>
      )}
    </div>
  );
}
