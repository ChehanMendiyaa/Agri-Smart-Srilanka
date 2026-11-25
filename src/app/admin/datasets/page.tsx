"use client";

import React, { useState } from "react";
import useSWR from "swr";
import { Upload, Edit3 } from "lucide-react";
import { apiFetch, swrFetcher } from "@/lib/client/fetcher";
import {
  Button,
  Card,
  PageHeader,
  StatusPill,
  SourceBadge,
  Tabs,
  Modal,
  Field,
  Input,
  Textarea,
  DataTable,
  Skeleton,
  ErrorState,
  useToast,
  type ColumnDef,
} from "@/components/ui";

interface CropRow {
  id: string;
  name: string;
  category: string;
  durationDays: { min: number; max: number };
  avgYieldPerAcreKg: number;
  baselineDemandMT: number;
  baselineSupplyMT: number;
  source: string;
  active: boolean;
}

interface DistrictRow {
  id: string;
  name: string;
  province: string;
  climateZone: string;
  elevationMeters: number;
  source: string;
  active: boolean;
}

interface MarketRow {
  id: string;
  code: string;
  name: string;
  districtId: string;
  transportRatePerKmPerMT: number;
  source: string;
  active: boolean;
}

export default function AdminDatasetsPage() {
  const { pushToast } = useToast();
  const [tab, setTab] = useState("crops");
  const [search, setSearch] = useState("");
  const [editingCrop, setEditingCrop] = useState<CropRow | null>(null);
  const [cropForm, setCropForm] = useState({
    minDays: "90",
    maxDays: "105",
    avgYield: "8500",
    baselineDemand: "16000",
    baselineSupply: "21500",
  });
  const [saving, setSaving] = useState(false);

  const [csvText, setCsvText] = useState(
    "marketId,cropId,date,farmgate,wholesale,retail,source\ndambulla,carrot-nuwaraeliya,2026-11-25,145,185,240,admin-csv"
  );
  const [previewResult, setPreviewResult] = useState<{
    previewCount: number;
    errorCount: number;
    errors: Array<{ line: number; error: string }>;
  } | null>(null);

  const { data, error, isLoading, mutate } = useSWR<{
    crops: CropRow[];
    districts: DistrictRow[];
    markets: MarketRow[];
  }>("/api/admin/datasets", swrFetcher);

  const crops = (data?.crops || []).filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );
  const districts = (data?.districts || []).filter((d) =>
    d.name.toLowerCase().includes(search.toLowerCase())
  );
  const markets = (data?.markets || []).filter((m) =>
    m.name.toLowerCase().includes(search.toLowerCase())
  );

  const openEditCrop = (c: CropRow) => {
    setEditingCrop(c);
    setCropForm({
      minDays: String(c.durationDays.min),
      maxDays: String(c.durationDays.max),
      avgYield: String(c.avgYieldPerAcreKg),
      baselineDemand: String(c.baselineDemandMT),
      baselineSupply: String(c.baselineSupplyMT),
    });
  };

  const handleSaveCrop = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCrop) return;
    setSaving(true);
    try {
      await apiFetch("/api/admin/datasets", {
        method: "PATCH",
        body: JSON.stringify({
          entity: "crop",
          id: editingCrop.id,
          updates: {
            durationDays: { min: Number(cropForm.minDays), max: Number(cropForm.maxDays) },
            avgYieldPerAcreKg: Number(cropForm.avgYield),
            baselineDemandMT: Number(cropForm.baselineDemand),
            baselineSupplyMT: Number(cropForm.baselineSupply),
          },
        }),
      });
      await mutate();
      setEditingCrop(null);
      pushToast({ title: "Crop parameters updated in database.", tone: "success" });
    } catch (err) {
      pushToast({
        title: "Update failed",
        description: err instanceof Error ? err.message : "Error saving crop.",
        tone: "danger",
      });
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (entity: "crop" | "district" | "market", id: string, active: boolean) => {
    try {
      await apiFetch("/api/admin/datasets", {
        method: "PATCH",
        body: JSON.stringify({ entity, id, updates: { active: !active } }),
      });
      await mutate();
      pushToast({ title: `${entity} ${!active ? "activated" : "deactivated"}.`, tone: "info" });
    } catch (err) {
      pushToast({
        title: "Toggle failed",
        description: err instanceof Error ? err.message : "Could not update status.",
        tone: "danger",
      });
    }
  };

  const handleCsvAction = async (mode: "preview" | "commit") => {
    setSaving(true);
    try {
      const res = await apiFetch<{
        previewCount?: number;
        insertedCount?: number;
        errorCount: number;
        errors?: Array<{ line: number; error: string }>;
      }>("/api/admin/datasets", {
        method: "POST",
        body: JSON.stringify({ entity: "csv-prices", mode, csvText }),
      });
      if (mode === "preview") {
        setPreviewResult({
          previewCount: res.previewCount ?? 0,
          errorCount: res.errorCount,
          errors: res.errors ?? [],
        });
      } else {
        setPreviewResult(null);
        pushToast({
          title: `Imported ${res.insertedCount ?? 0} market price row(s)`,
          tone: "success",
        });
      }
    } catch (err) {
      pushToast({
        title: "CSV import failed",
        description: err instanceof Error ? err.message : "Check CSV headers.",
        tone: "danger",
      });
    } finally {
      setSaving(false);
    }
  };

  const cropColumns: ColumnDef<CropRow>[] = [
    { key: "name", header: "Crop", render: (c) => <span className="font-medium">{c.name}</span> },
    {
      key: "duration",
      header: "Duration",
      render: (c) => <span>{c.durationDays.min}–{c.durationDays.max} d</span>,
    },
    {
      key: "baseline",
      header: "Baseline (D / S)",
      render: (c) => (
        <span>
          {c.baselineDemandMT.toLocaleString()} / {c.baselineSupplyMT.toLocaleString()} MT
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (c) => <StatusPill status={c.active ? "Active" : "Inactive"} tone={c.active ? "success" : "danger"} />,
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (c) => (
        <div className="flex justify-end gap-1.5">
          <Button variant="secondary" size="sm" onClick={() => openEditCrop(c)}>
            <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => toggleActive("crop", c.id, c.active)}>
            {c.active ? "Disable" : "Enable"}
          </Button>
        </div>
      ),
    },
  ];

  const districtColumns: ColumnDef<DistrictRow>[] = [
    { key: "name", header: "District", render: (d) => <span className="font-medium">{d.name}</span> },
    { key: "province", header: "Province", render: (d) => <span>{d.province}</span> },
    { key: "climate", header: "Climate", render: (d) => <span>{d.climateZone}</span> },
    {
      key: "status",
      header: "Status",
      render: (d) => <StatusPill status={d.active ? "Active" : "Inactive"} tone={d.active ? "success" : "danger"} />,
    },
    {
      key: "actions",
      header: "Toggle",
      align: "right",
      render: (d) => (
        <Button variant="ghost" size="sm" onClick={() => toggleActive("district", d.id, d.active)}>
          {d.active ? "Disable" : "Enable"}
        </Button>
      ),
    },
  ];

  const marketColumns: ColumnDef<MarketRow>[] = [
    { key: "code", header: "Code", render: (m) => <span className="font-mono font-semibold">{m.code}</span> },
    { key: "name", header: "Market", render: (m) => <span>{m.name}</span> },
    { key: "rate", header: "Transport Rate", render: (m) => <span>Rs. {m.transportRatePerKmPerMT}/km/MT</span> },
    {
      key: "status",
      header: "Status",
      render: (m) => <StatusPill status={m.active ? "Active" : "Inactive"} tone={m.active ? "success" : "danger"} />,
    },
    {
      key: "actions",
      header: "Toggle",
      align: "right",
      render: (m) => (
        <Button variant="ghost" size="sm" onClick={() => toggleActive("market", m.id, m.active)}>
          {m.active ? "Disable" : "Enable"}
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Datasets & Market Price CSV Import"
        description="Edit MongoDB reference tables (changes immediately update recommendations and forecasts) or import market prices."
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <Tabs
          value={tab}
          onChange={setTab}
          options={[
            { id: "crops", label: "Crops", count: crops.length },
            { id: "districts", label: "Districts", count: districts.length },
            { id: "markets", label: "Markets", count: markets.length },
            { id: "csv", label: "CSV Price Import" },
          ]}
        />

        {tab !== "csv" && (
          <Input
            aria-label="Filter datasets"
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="sm:w-64"
          />
        )}
      </div>

      {isLoading ? (
        <Skeleton className="h-72 w-full rounded-xl" />
      ) : error ? (
        <ErrorState title="Could not load datasets" message={error.message} onRetry={() => mutate()} />
      ) : tab === "crops" ? (
        <DataTable<CropRow> data={crops} columns={cropColumns} rowKey={(c) => c.id} />
      ) : tab === "districts" ? (
        <DataTable<DistrictRow> data={districts} columns={districtColumns} rowKey={(d) => d.id} />
      ) : tab === "markets" ? (
        <DataTable<MarketRow> data={markets} columns={marketColumns} rowKey={(m) => m.id} />
      ) : (
        <Card className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h2 className="font-semibold text-base text-slate-900">Import Market Prices CSV</h2>
              <p className="text-xs text-slate-500">
                Headers: marketId, cropId, date, farmgate, wholesale, retail, source
              </p>
            </div>
            <SourceBadge source="admin-csv" verified={false} />
          </div>

          <Textarea
            rows={6}
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            className="font-mono text-xs"
          />

          {previewResult && (
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1">
              <div>
                Valid rows ready: <strong>{previewResult.previewCount}</strong> · Errors:{" "}
                <strong className={previewResult.errorCount > 0 ? "text-red-700" : "text-emerald-700"}>
                  {previewResult.errorCount}
                </strong>
              </div>
              {previewResult.errors.map((e, i) => (
                <div key={i} className="text-red-700">
                  Line {e.line}: {e.error}
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-wrap gap-2 justify-end">
            <Button variant="secondary" loading={saving} onClick={() => handleCsvAction("preview")}>
              Validate & Preview
            </Button>
            <Button
              loading={saving}
              onClick={() => handleCsvAction("commit")}
              leftIcon={<Upload className="w-4 h-4" aria-hidden="true" />}
            >
              Commit Import
            </Button>
          </div>
        </Card>
      )}

      <Modal
        open={Boolean(editingCrop)}
        onClose={() => setEditingCrop(null)}
        title={editingCrop ? `Edit Crop — ${editingCrop.name}` : ""}
      >
        <form onSubmit={handleSaveCrop} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Min Duration (Days)" htmlFor="ec-min" required>
              <Input
                id="ec-min"
                type="number"
                value={cropForm.minDays}
                onChange={(e) => setCropForm({ ...cropForm, minDays: e.target.value })}
              />
            </Field>
            <Field label="Max Duration (Days)" htmlFor="ec-max" required>
              <Input
                id="ec-max"
                type="number"
                value={cropForm.maxDays}
                onChange={(e) => setCropForm({ ...cropForm, maxDays: e.target.value })}
              />
            </Field>
          </div>

          <Field label="Average Yield (kg/acre)" htmlFor="ec-yield" required>
            <Input
              id="ec-yield"
              type="number"
              value={cropForm.avgYield}
              onChange={(e) => setCropForm({ ...cropForm, avgYield: e.target.value })}
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Baseline Demand (MT)" htmlFor="ec-dem" required>
              <Input
                id="ec-dem"
                type="number"
                value={cropForm.baselineDemand}
                onChange={(e) => setCropForm({ ...cropForm, baselineDemand: e.target.value })}
              />
            </Field>
            <Field label="Baseline Supply (MT)" htmlFor="ec-sup" required>
              <Input
                id="ec-sup"
                type="number"
                value={cropForm.baselineSupply}
                onChange={(e) => setCropForm({ ...cropForm, baselineSupply: e.target.value })}
              />
            </Field>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setEditingCrop(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
