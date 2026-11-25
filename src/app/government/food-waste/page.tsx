"use client";

import React from "react";
import useSWR from "swr";
import { Download } from "lucide-react";
import { swrFetcher } from "@/lib/client/fetcher";
import { downloadCsv } from "@/lib/client/csv";
import { formatKg } from "@/lib/utils";
import {
  Button,
  Card,
  StatCard,
  PageHeader,
  StatusPill,
  SourceBadge,
  EmptyState,
  ErrorState,
  Skeleton,
} from "@/components/ui";

interface FoodWasteResponse {
  foodWaste: {
    totalGlutSurplusMT: number;
    totalUnsoldKg: number;
    glutCrops: Array<{
      cropId: string;
      cropName: string;
      gapMT: number;
      gapPercentage: number;
      status: string;
      baselineSource: string;
      baselineAsOf: string;
      recommendation: string;
    }>;
    unsoldListings: Array<{
      _id: string;
      cropName: string;
      districtName: string;
      remainingKg: number;
      askingPricePerKg: number;
      expectedDate: string;
      status: string;
    }>;
  };
}

export default function FoodWastePage() {
  const { data, error, isLoading, mutate } = useSWR<FoodWasteResponse>(
    "/api/government/overview",
    swrFetcher
  );

  const fw = data?.foodWaste;

  const handleExport = () => {
    if (!fw) return;
    downloadCsv(
      `agrismart-food-waste-risk-${new Date().toISOString().slice(0, 10)}.csv`,
      ["Crop", "Projected Surplus (MT)", "Status", "Recommendation", "Source"],
      fw.glutCrops.map((c) => [
        c.cropName,
        Math.max(0, -c.gapMT),
        c.status,
        c.recommendation,
        c.baselineSource,
      ])
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Food Waste & Glut Prevention"
        description="Monitors oversupply-risk crops and uncontracted farmer harvest listings."
        actions={
          <Button
            onClick={handleExport}
            disabled={!fw || fw.glutCrops.length === 0}
            leftIcon={<Download className="w-4 h-4" aria-hidden="true" />}
          >
            Export CSV
          </Button>
        }
      />

      {isLoading ? (
        <Skeleton className="h-64 w-full rounded-xl" />
      ) : error || !fw ? (
        <ErrorState
          title="Unable to load surplus monitor"
          message={error?.message}
          onRetry={() => mutate()}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard
              label="Oversupply Watch Crops"
              value={fw.glutCrops.length}
              hint="Crops exceeding demand threshold"
            />
            <StatCard
              label="Projected Surplus Volume"
              value={`${fw.totalGlutSurplusMT.toLocaleString()} MT`}
              hint="Baseline + registered surplus"
            />
            <StatCard
              label="Uncontracted Listings"
              value={formatKg(fw.totalUnsoldKg)}
              hint={`${fw.unsoldListings.length} open harvest batches`}
            />
          </div>

          <div className="space-y-3">
            <h2 className="font-semibold text-base text-slate-900">Glut Watchlist Crops</h2>
            {fw.glutCrops.length === 0 ? (
              <EmptyState
                title="No crops in oversupply"
                description="All monitored crops are currently balanced or in shortage."
              />
            ) : (
              fw.glutCrops.map((item) => (
                <Card key={item.cropId} className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-base text-slate-900">{item.cropName}</span>
                      <StatusPill status={item.status} />
                    </div>
                    <SourceBadge
                      source={item.baselineSource}
                      asOfDate={item.baselineAsOf}
                      verified={item.baselineSource !== "demo"}
                    />
                  </div>
                  <p className="text-xs text-slate-700">
                    Projected surplus: <strong>{Math.round(Math.max(0, -item.gapMT))} MT</strong> (
                    {Math.abs(item.gapPercentage)}% above demand)
                  </p>
                  <p className="text-xs text-slate-600">{item.recommendation}</p>
                </Card>
              ))
            )}
          </div>

          <div className="space-y-3">
            <h2 className="font-semibold text-base text-slate-900">
              Uncontracted Harvest Batches ({fw.unsoldListings.length})
            </h2>
            {fw.unsoldListings.length === 0 ? (
              <EmptyState
                title="No uncontracted batches"
                description="All published farmer harvests are currently contracted."
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {fw.unsoldListings.map((l) => (
                  <Card key={l._id} className="flex items-center justify-between gap-3">
                    <div>
                      <div className="font-semibold text-sm text-slate-900">{l.cropName}</div>
                      <div className="text-xs text-slate-500">
                        {l.districtName} · Harvest {new Date(l.expectedDate).toLocaleDateString("en-LK")}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold text-sm text-emerald-700">
                        {formatKg(l.remainingKg)}
                      </div>
                      <div className="text-xs text-slate-500">Rs. {l.askingPricePerKg}/kg</div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
