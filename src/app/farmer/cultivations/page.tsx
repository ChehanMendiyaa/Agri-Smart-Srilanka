"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import useSWR from "swr";
import { Plus, Trash2 } from "lucide-react";
import { apiFetch, swrFetcher } from "@/lib/client/fetcher";
import { formatKg } from "@/lib/utils";
import {
  Button,
  Card,
  PageHeader,
  StatusPill,
  Modal,
  ConfirmDialog,
  Field,
  Input,
  Select,
  EmptyState,
  ErrorState,
  Skeleton,
  useToast,
  CropImage,
} from "@/components/ui";

interface CultivationItem {
  _id: string;
  farmId: string;
  farmName: string;
  cropId: string;
  cropName: string;
  acres: number;
  plantedDate: string;
  expectedHarvestDate: string;
  expectedYieldKg: number;
  contractedKg: number;
  status: string;
}

const STAGES = [
  "Planned",
  "Vegetative",
  "Flowering",
  "Maturity",
  "Harvesting",
  "Harvested",
] as const;

export default function CultivationsPage() {
  const { pushToast } = useToast();
  const [showAddModal, setShowAddModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const { data: cultData, isLoading, error, mutate } = useSWR<{ cultivations: CultivationItem[] }>(
    "/api/cultivations",
    swrFetcher
  );
  const { data: farmsData } = useSWR<{ farms: Array<{ _id: string; name: string; landSizeAcres: number }> }>(
    "/api/farms",
    swrFetcher
  );
  const { data: refData } = useSWR<{ crops: Array<{ id: string; name: string; avgYieldPerAcreKg: number; durationDays: { min: number; max: number } }> }>(
    "/api/reference",
    swrFetcher
  );

  const farms = useMemo(() => farmsData?.farms ?? [], [farmsData?.farms]);
  const crops = useMemo(() => refData?.crops ?? [], [refData?.crops]);
  const cultivations = cultData?.cultivations ?? [];

  const [form, setForm] = useState({
    farmId: "",
    cropId: "",
    acres: "1",
    plantedDate: new Date().toISOString().slice(0, 10),
    expectedHarvestDate: new Date(Date.now() + 90 * 86400_000).toISOString().slice(0, 10),
    status: "Vegetative",
  });

  useEffect(() => {
    if (!form.farmId && farms[0]?._id) {
      setForm((prev) => ({ ...prev, farmId: farms[0]._id }));
    }
    if (!form.cropId && crops[0]?.id) {
      setForm((prev) => ({ ...prev, cropId: crops[0].id }));
    }
  }, [farms, crops, form.farmId, form.cropId]);

  const selectedCrop = crops.find((c) => c.id === form.cropId);
  const estimatedYieldPreview = selectedCrop
    ? Math.round(selectedCrop.avgYieldPerAcreKg * (Number(form.acres) || 0))
    : 0;

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiFetch("/api/cultivations", {
        method: "POST",
        body: JSON.stringify({
          farmId: form.farmId,
          cropId: form.cropId,
          acres: Number(form.acres),
          plantedDate: form.plantedDate,
          expectedHarvestDate: form.expectedHarvestDate,
          status: form.status,
        }),
      });
      await mutate();
      setShowAddModal(false);
      pushToast({ title: "Cultivation plot recorded.", tone: "success" });
    } catch (err) {
      pushToast({
        title: "Could not add plot",
        description: err instanceof Error ? err.message : "Validation failed.",
        tone: "danger",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (id: string, nextStatus: string) => {
    try {
      await apiFetch(`/api/cultivations/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });
      await mutate();
      pushToast({ title: `Updated status to ${nextStatus}`, tone: "success" });
    } catch (err) {
      pushToast({
        title: "Status update failed",
        description: err instanceof Error ? err.message : "Error updating plot.",
        tone: "danger",
      });
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await apiFetch(`/api/cultivations/${deleteTarget}`, { method: "DELETE" });
      await mutate();
      pushToast({ title: "Cultivation removed", tone: "info" });
    } catch (err) {
      pushToast({
        title: "Delete failed",
        description: err instanceof Error ? err.message : "Error removing plot.",
        tone: "danger",
      });
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Cultivations"
        description="Track active field plots, growth stages, and expected harvest yields."
        actions={
          <Button
            disabled={farms.length === 0}
            onClick={() => setShowAddModal(true)}
            leftIcon={<Plus className="w-4 h-4" aria-hidden="true" />}
          >
            Add Plot
          </Button>
        }
      />

      {farms.length === 0 && !isLoading && (
        <EmptyState
          title="Register a farm first"
          description="Create your farm profile before adding cultivation plots."
          action={
            <Link href="/farmer/my-farm" className="btn-primary text-xs">
              Configure My Farm
            </Link>
          }
        />
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-56 rounded-xl" />
          ))}
        </div>
      ) : error ? (
        <ErrorState
          title="Unable to load cultivations"
          message={error.message}
          onRetry={() => mutate()}
        />
      ) : cultivations.length === 0 ? (
        farms.length > 0 && (
          <EmptyState
            title="No cultivation plots yet"
            description="Record your active plantings to track harvest volume and supply outlook."
            action={
              <Button onClick={() => setShowAddModal(true)} leftIcon={<Plus className="w-4 h-4" />}>
                Add First Plot
              </Button>
            }
          />
        )
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {cultivations.map((crop) => {
            const pct =
              crop.status === "Harvested"
                ? "100%"
                : crop.status === "Harvesting"
                  ? "90%"
                  : crop.status === "Maturity"
                    ? "75%"
                    : crop.status === "Flowering"
                      ? "50%"
                      : crop.status === "Vegetative"
                        ? "30%"
                        : "15%";

            return (
              <Card key={crop._id} className="flex flex-col justify-between space-y-4 group overflow-hidden hover-lift">
                <div className="space-y-3">
                  <CropImage variant="banner" cropId={crop.cropId} alt={crop.cropName} className="-mx-5 -mt-5 mb-1 w-auto h-40" />
                  <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100">
                    <div>
                      <span className="font-semibold text-sm text-slate-900 block">
                        {crop.cropName}
                      </span>
                      <span className="text-xs text-slate-500">{crop.farmName}</span>
                    </div>
                    <StatusPill status={crop.status} />
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Area</span>
                      <span className="font-medium text-slate-900">{crop.acres} Acres</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Planted</span>
                      <span className="font-medium text-slate-900">
                        {new Date(crop.plantedDate).toLocaleDateString("en-LK")}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Expected Harvest</span>
                      <span className="font-medium text-emerald-700">
                        {new Date(crop.expectedHarvestDate).toLocaleDateString("en-LK")}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Est. Yield</span>
                      <span className="font-medium text-slate-900">
                        {formatKg(crop.expectedYieldKg)}
                      </span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 space-y-1.5">
                    <div className="flex justify-between text-2xs text-slate-500">
                      <span>Growth Stage</span>
                      <span>{pct}</span>
                    </div>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-emerald-600 h-full rounded-full" style={{ width: pct }} />
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                  <Select
                    aria-label="Update cultivation stage"
                    value={crop.status}
                    onChange={(e) => handleStatusChange(crop._id, e.target.value)}
                    className="h-9 text-xs"
                  >
                    {STAGES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </Select>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setDeleteTarget(crop._id)}
                    aria-label={`Remove ${crop.cropName} plot`}
                  >
                    <Trash2 className="w-4 h-4 text-status-dangerFg" aria-hidden="true" />
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add Cultivation Plot"
        description="Expected yield is computed from crop baseline yield and acreage."
      >
        <form onSubmit={handleAdd} className="space-y-4">
          <Field label="Farm" htmlFor="cult-farm" required>
            <Select
              id="cult-farm"
              value={form.farmId}
              onChange={(e) => setForm({ ...form, farmId: e.target.value })}
            >
              {farms.map((f) => (
                <option key={f._id} value={f._id}>
                  {f.name} ({f.landSizeAcres} ac)
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Crop" htmlFor="cult-crop" required>
            <Select
              id="cult-crop"
              value={form.cropId}
              onChange={(e) => setForm({ ...form, cropId: e.target.value })}
            >
              {crops.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </Field>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Area (Acres)" htmlFor="cult-acres" required>
              <Input
                id="cult-acres"
                type="number"
                step="0.25"
                min="0.1"
                value={form.acres}
                onChange={(e) => setForm({ ...form, acres: e.target.value })}
              />
            </Field>

            <Field label="Growth Stage" htmlFor="cult-status" required>
              <Select
                id="cult-status"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                {STAGES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </Select>
            </Field>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Planted Date" htmlFor="cult-planted" required>
              <Input
                id="cult-planted"
                type="date"
                value={form.plantedDate}
                onChange={(e) => setForm({ ...form, plantedDate: e.target.value })}
              />
            </Field>

            <Field label="Expected Harvest Date" htmlFor="cult-harvest" required>
              <Input
                id="cult-harvest"
                type="date"
                value={form.expectedHarvestDate}
                onChange={(e) => setForm({ ...form, expectedHarvestDate: e.target.value })}
              />
            </Field>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs flex justify-between">
            <span className="text-slate-600">Estimated Baseline Yield</span>
            <strong className="text-emerald-700">{formatKg(estimatedYieldPreview)}</strong>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setShowAddModal(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Save Cultivation
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Remove cultivation plot?"
        message="This permanently removes the plot record from your farm."
        confirmLabel="Remove"
        danger
      />
    </div>
  );
}
