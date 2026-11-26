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
    Demand: c.baselineDemandMT,
    BaselineSupply: c.baselineSupplyMT,
    RegisteredSupply: c.registeredSupplyMT,
  }));

  const handleExport = () => {
    downloadCsv(
      `agrismart-demand-forecast-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        "Crop",
        "Category",
        "Baseline Demand (MT)",
        "Baseline Supply (MT)",
        "Registered Farmer Supply (MT)",
        "Total Projected Supply (MT)",
        "Gap (%)",
        "Status",
        "Baseline Source",
        "As Of",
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
      header: "Crop",
      render: (r) => <span className="font-medium text-slate-900">{r.cropName}</span>,
    },
    {
      key: "demand",
      header: "Baseline Demand",
      align: "right",
      render: (r) => <span>{r.baselineDemandMT.toLocaleString()} MT</span>,
    },
    {
      key: "baseline",
      header: "Baseline Supply",
      align: "right",
      render: (r) => <span>{r.baselineSupplyMT.toLocaleString()} MT</span>,
    },
    {
      key: "registered",
      header: "Registered Supply",
      align: "right",
      render: (r) => (
        <span className="font-semibold text-blue-700">{r.registeredSupplyMT.toLocaleString()} MT</span>
      ),
    },
    {
      key: "status",
      header: "Outlook",
      render: (r) => <StatusPill status={`${r.status} (${r.gapPercentage > 0 ? "+" : ""}${r.gapPercentage}%)`} />,
    },
    {
      key: "source",
      header: "Source & Verification",
      render: (r) => (
        <div className="space-y-1">
          <SourceBadge
            source={
              r.productionStatVerified
                ? r.verifiedYieldKgPerHa
                  ? `${r.baselineSource} (${r.verifiedYieldKgPerHa} kg/ha)`
                  : r.baselineSource
                : "Unverified crop baseline"
            }
            asOfDate={r.baselineAsOf}
            verified={Boolean(r.productionStatVerified && r.demandBaselineVerified)}
          />
          {r.unverifiedNotes && r.unverifiedNotes.length > 0 && (
            <div className="text-2xs text-amber-700">{r.unverifiedNotes[0]}</div>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="National Demand & Supply Forecasting"
        description={
          data?.dataCoverage ||
          "Separates admin-managed crop baselines from live farmer cultivation registrations."
        }
        badge={data ? <StatusPill status={data.season} tone="info" /> : undefined}
        actions={
          <Button
            onClick={handleExport}
            disabled={filtered.length === 0}
            leftIcon={<Download className="w-4 h-4" aria-hidden="true" />}
          >
            Export CSV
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
            title="Supply vs. Demand (MT)"
            description="Registered farmer cultivations stack separately from documented baseline supply"
            headerAction={
              <Select
                aria-label="Filter category"
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="sm:w-56"
              >
                <option value="ALL">All Categories</option>
                <option value="Paddy">Paddy / Rice</option>
                <option value="Up-Country Vegetable">Up-Country Vegetables</option>
                <option value="Low-Country Vegetable">Low-Country Vegetables</option>
                <option value="Grain & Legume">Grains & Legumes</option>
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
                  <Bar dataKey="Demand" name="Baseline Demand (MT)" fill="var(--chart-secondary)" radius={[4, 4, 0, 0]} />
                  <Bar
                    dataKey="BaselineSupply"
                    name="Baseline Supply (MT)"
                    stackId="sup"
                    fill="var(--chart-primary)"
                  />
                  <Bar
                    dataKey="RegisteredSupply"
                    name="Registered Supply (MT)"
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
              title="No crops in selected category"
              description="Choose another crop category above."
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
