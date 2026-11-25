"use client";

import React from "react";
import useSWR from "swr";
import { Download } from "lucide-react";
import { swrFetcher } from "@/lib/client/fetcher";
import { downloadCsv } from "@/lib/client/csv";
import {
  Button,
  PageHeader,
  StatusPill,
  SourceBadge,
  DataTable,
  Skeleton,
  ErrorState,
  EmptyState,
  type ColumnDef,
} from "@/components/ui";

interface ProductionCropRow {
  id: string;
  name: string;
  sinhalaName: string;
  tamilName: string;
  category: string;
  suitableAgroZones: string[];
  durationDays: { min: number; max: number };
  avgYieldPerAcreKg: number;
  baselineDemandMT: number;
  baselineSupplyMT: number;
  source: string;
  baselineAsOf: string;
}

export default function GovernmentProductionPage() {
  const { data, error, isLoading, mutate } = useSWR<{
    crops: ProductionCropRow[];
  }>("/api/reference", swrFetcher);

  const crops = data?.crops || [];

  const handleExport = () => {
    downloadCsv(
      `agrismart-crop-register-${new Date().toISOString().slice(0, 10)}.csv`,
      ["ID", "Name", "Category", "Agro-Zones", "Min Days", "Max Days", "Avg Yield kg/ac", "Source"],
      crops.map((c) => [
        c.id,
        c.name,
        c.category,
        c.suitableAgroZones.join("; "),
        c.durationDays.min,
        c.durationDays.max,
        c.avgYieldPerAcreKg,
        c.source,
      ])
    );
  };

  const columns: ColumnDef<ProductionCropRow>[] = [
    {
      key: "name",
      header: "Crop",
      render: (c) => (
        <div>
          <div className="font-medium text-slate-900">{c.name}</div>
          <div className="text-2xs text-slate-500">
            {c.sinhalaName} · {c.tamilName}
          </div>
        </div>
      ),
    },
    { key: "category", header: "Category", render: (c) => <span>{c.category}</span> },
    {
      key: "zones",
      header: "Agro-Zones",
      render: (c) => <span className="font-mono text-blue-700">{c.suitableAgroZones.join(", ")}</span>,
    },
    {
      key: "duration",
      header: "Duration",
      render: (c) => <span>{c.durationDays.min}–{c.durationDays.max} d</span>,
    },
    {
      key: "yield",
      header: "Avg Yield / ac",
      align: "right",
      render: (c) => <span className="font-medium text-emerald-700">{c.avgYieldPerAcreKg.toLocaleString()} kg</span>,
    },
    {
      key: "source",
      header: "Source",
      render: (c) => <SourceBadge source={c.source} asOfDate={c.baselineAsOf} verified={c.source !== "demo"} />,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Crop Production Registers"
        description="Crop reference parameters and yield baselines stored in MongoDB."
        badge={<StatusPill status={`${crops.length} Active Crops`} tone="info" />}
        actions={
          <Button
            onClick={handleExport}
            disabled={crops.length === 0}
            leftIcon={<Download className="w-4 h-4" aria-hidden="true" />}
          >
            Export CSV
          </Button>
        }
      />

      {isLoading ? (
        <Skeleton className="h-72 w-full rounded-xl" />
      ) : error ? (
        <ErrorState title="Could not load crop register" message={error.message} onRetry={() => mutate()} />
      ) : crops.length === 0 ? (
        <EmptyState title="No crops in register" description="Add crops from Admin Datasets." />
      ) : (
        <DataTable<ProductionCropRow> data={crops} columns={columns} rowKey={(c) => c.id} />
      )}
    </div>
  );
}
