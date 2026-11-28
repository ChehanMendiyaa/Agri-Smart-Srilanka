"use client";

import React, { useState } from "react";
import Link from "next/link";
import useSWR from "swr";
import { MapPin, ArrowRight, Map as MapIcon, Wheat, Warehouse, ShoppingBasket, Bug, Megaphone } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { swrFetcher } from "@/lib/client/fetcher";
import { SriLankaMap } from "@/components/maps/SriLankaMap";
import type { DistrictOption } from "@/components/maps/FarmLocationPicker";
import {
  Card,
  StatCard,
  PageHeader,
  StatusPill,
  SourceBadge,
  ChartCard,
  CHART_TOOLTIP_STYLE,
  Skeleton,
  ErrorState,
} from "@/components/ui";

interface GovOverviewResponse {
  counts: {
    farms: number;
    activeCultivations: number;
    districts: number;
    crops: number;
    diseaseReports: number;
    directives: number;
  };
  farms: Array<{
    id: string;
    name: string;
    districtId: string;
    districtName: string;
    agroZone: string;
    landSizeAcres: number;
    waterSource: string;
    lat: number;
    lng: number;
  }>;
  forecast: {
    summary: {
      season: string;
      totalRegisteredAcres: number;
      totalBaselineSupplyMT: number;
      totalRegisteredSupplyMT: number;
      totalProjectedDemandMT: number;
      nationalSelfSufficiencyRate: number;
      criticalShortageCrops: string[];
      criticalOversupplyCrops: string[];
    };
    cropForecasts: Array<{
      cropId: string;
      cropName: string;
      baselineDemandMT: number;
      baselineSupplyMT: number;
      registeredSupplyMT: number;
      status: string;
      baselineSource: string;
      baselineAsOf: string;
    }>;
  };
}

export default function GovernmentOverviewPage() {
  const { data, error, isLoading, mutate } = useSWR<GovOverviewResponse>(
    "/api/government/overview",
    swrFetcher
  );
  const { data: refData } = useSWR<{ districts: DistrictOption[] }>("/api/reference", swrFetcher);

  const districts = refData?.districts || [];
  const [selectedDistrictId, setSelectedDistrictId] = useState("nuwara-eliya");
  const selectedDistrict =
    districts.find((d) => d.id === selectedDistrictId) || districts[0];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-24 w-full rounded-xl" />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <ErrorState
        title="Unable to load command overview"
        message={error?.message}
        onRetry={() => mutate()}
      />
    );
  }

  const { counts, farms, forecast } = data;
  const chartData = forecast.cropForecasts.slice(0, 7).map((c) => ({
    crop: c.cropName.split(" ")[0],
    Demand: c.baselineDemandMT,
    Baseline: c.baselineSupplyMT,
    Registered: c.registeredSupplyMT,
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        variant="photo"
        title="National Agricultural Command Overview"
        description={`Aggregated database telemetry for ${forecast.summary.season}.`}
        badge={<StatusPill status={`${counts.farms} Registered Farms`} tone="info" />}
        actions={
          <div className="flex flex-wrap gap-2">
            <Link href="/government/demand-forecasting" className="btn-secondary text-xs">
              Demand Forecasting
            </Link>
            <Link href="/government/reports" className="btn-primary text-xs">
              Publish Directive
            </Link>
          </div>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6 gap-3 sm:gap-4">
        <StatCard tone="green" icon={<MapIcon aria-hidden="true" />} label="Registered Acres" value={`${forecast.summary.totalRegisteredAcres} ac`} />
        <StatCard tone="amber" icon={<Wheat aria-hidden="true" />} label="Baseline Supply" value={`${forecast.summary.totalBaselineSupplyMT.toLocaleString()} MT`} />
        <StatCard tone="teal" icon={<Warehouse aria-hidden="true" />} label="Registered Supply" value={`${forecast.summary.totalRegisteredSupplyMT.toLocaleString()} MT`} />
        <StatCard tone="blue" icon={<ShoppingBasket aria-hidden="true" />} label="Baseline Demand" value={`${forecast.summary.totalProjectedDemandMT.toLocaleString()} MT`} />
        <StatCard tone="red" icon={<Bug aria-hidden="true" />} label="Disease Reports" value={counts.diseaseReports} />
        <StatCard tone="violet" icon={<Megaphone aria-hidden="true" />} label="Directives Sent" value={counts.directives} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-semibold text-base text-slate-900 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-blue-600" aria-hidden="true" />
                <span>National Agricultural GIS Map</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Live farm pins and district reference centroids from MongoDB
              </p>
            </div>
            {selectedDistrict && <StatusPill status={selectedDistrict.name} tone="info" />}
          </div>

          <SriLankaMap
            districts={districts}
            farms={farms}
            selectedDistrictId={selectedDistrict?.id}
            onDistrictSelect={(d) => setSelectedDistrictId(d.id)}
            className="h-[360px] w-full"
          />

          {selectedDistrict && (
            <div className="pt-3 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <span className="text-slate-500 block">District</span>
                <span className="font-medium text-slate-900">{selectedDistrict.name}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Agro-Zones</span>
                <span className="font-medium text-blue-700">{selectedDistrict.agroZones.join(", ")}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Elevation</span>
                <span className="font-medium text-slate-900">{selectedDistrict.elevationMeters} m</span>
              </div>
              <div>
                <span className="text-slate-500 block">Climate</span>
                <span className="font-medium text-slate-900">{selectedDistrict.climateZone}</span>
              </div>
            </div>
          )}
        </Card>

        <div className="lg:col-span-5 space-y-4">
          <ChartCard
            title="Supply vs. Baseline Demand (MT)"
            description="Baseline supply and farmer registered supply plotted separately"
            headerAction={
              <SourceBadge
                source={forecast.cropForecasts[0]?.baselineSource || "demo"}
                asOfDate={forecast.cropForecasts[0]?.baselineAsOf}
                verified={forecast.cropForecasts[0]?.baselineSource !== "demo"}
              />
            }
          >
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
                  <XAxis dataKey="crop" stroke="var(--chart-neutral)" fontSize={11} />
                  <YAxis stroke="var(--chart-neutral)" fontSize={11} />
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                  <Bar dataKey="Demand" fill="var(--chart-secondary)" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="Baseline" fill="var(--chart-primary)" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="Registered" fill="var(--chart-tertiary)" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <Card className="space-y-2 text-xs">
            <div className="font-semibold text-slate-900">Status Highlights</div>
            <p className="text-slate-600">
              Shortage watchlist:{" "}
              <strong>{forecast.summary.criticalShortageCrops.join(", ") || "None"}</strong>
            </p>
            <p className="text-slate-600">
              Oversupply watchlist:{" "}
              <strong>{forecast.summary.criticalOversupplyCrops.join(", ") || "None"}</strong>
            </p>
            <Link
              href="/government/demand-forecasting"
              className="inline-flex items-center gap-1 text-blue-700 font-medium hover:underline pt-1"
            >
              <span>Inspect full crop breakdown</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </Card>
        </div>
      </div>
    </div>
  );
}
