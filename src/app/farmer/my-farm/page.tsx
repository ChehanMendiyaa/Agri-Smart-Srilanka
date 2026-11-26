"use client";

import React, { useEffect, useMemo, useState } from "react";
import useSWR from "swr";
import { CheckCircle2, ChevronRight, ChevronLeft, Save } from "lucide-react";
import { apiFetch, swrFetcher } from "@/lib/client/fetcher";
import { FarmLocationPicker, type DistrictOption } from "@/components/maps/FarmLocationPicker";
import { SriLankaMap } from "@/components/maps/SriLankaMap";
import { useLanguage } from "@/components/shared/LanguageContext";
import {
  Button,
  Card,
  PageHeader,
  Field,
  Input,
  Select,
  StatusPill,
  Skeleton,
  ErrorState,
  useToast,
} from "@/components/ui";

const STEPS = [
  { num: 1, label: "Farm Profile" },
  { num: 2, label: "Location" },
  { num: 3, label: "Soil & Water" },
];

interface FarmRecord {
  _id: string;
  name: string;
  districtId: string;
  dsDivision: string;
  gnDivision?: string;
  agroZone: string;
  elevationM: number;
  location: { type: "Point"; coordinates: [number, number] };
  landSizeAcres: number;
  soilType: string;
  soilPh: number;
  waterSource: string;
  landType: string;
}

interface FarmProfileFormState {
  name: string;
  districtId: string;
  dsDivision: string;
  gnDivision: string;
  agroZone: string;
  elevationM: number | "";
  latitude: number | "";
  longitude: number | "";
  landSizeAcres: string;
  soilType: string;
  soilPh: string;
  waterSource: string;
  landType: string;
}

export default function MyFarmPage() {
  const { t } = useLanguage();
  const { pushToast } = useToast();
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);

  const { data: refData, isLoading: refLoading, error: refError } = useSWR<{
    districts: DistrictOption[];
  }>("/api/reference", swrFetcher);

  const {
    data: farmsData,
    isLoading: farmsLoading,
    error: farmsError,
    mutate,
  } = useSWR<{ farms: FarmRecord[] }>("/api/farms", swrFetcher);

  const districts = useMemo(() => refData?.districts ?? [], [refData?.districts]);
  const existingFarm = farmsData?.farms?.[0] || null;

  const [form, setForm] = useState<FarmProfileFormState>({
    name: "",
    districtId: "",
    dsDivision: "",
    gnDivision: "",
    agroZone: "",
    elevationM: "",
    latitude: "",
    longitude: "",
    landSizeAcres: "",
    soilType: "",
    soilPh: "",
    waterSource: "",
    landType: "",
  });

  useEffect(() => {
    if (existingFarm) {
      setForm({
        name: existingFarm.name,
        districtId: existingFarm.districtId,
        dsDivision: existingFarm.dsDivision,
        gnDivision: existingFarm.gnDivision || "",
        agroZone: existingFarm.agroZone,
        elevationM: existingFarm.elevationM,
        longitude: existingFarm.location.coordinates[0],
        latitude: existingFarm.location.coordinates[1],
        landSizeAcres: String(existingFarm.landSizeAcres),
        soilType: existingFarm.soilType,
        soilPh: String(existingFarm.soilPh),
        waterSource: existingFarm.waterSource,
        landType: existingFarm.landType,
      });
    }
  }, [existingFarm, districts]);

  const handleSave = async () => {
    if (!form.name.trim() || !form.districtId || !form.dsDivision || !form.agroZone ||
      form.elevationM === "" || form.latitude === "" || form.longitude === "" ||
      !form.landSizeAcres || !form.soilType || form.soilPh === "" || !form.waterSource || !form.landType) {
      pushToast({
        title: !form.name.trim() ? t.common.enterFarmName : t.common.completeRequiredFields,
        tone: "warning",
      });
      if (!form.name.trim()) setStep(1);
      else if (!form.districtId || !form.dsDivision || !form.agroZone || form.elevationM === "" || form.latitude === "" || form.longitude === "") setStep(2);
      else setStep(3);
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        districtId: form.districtId,
        dsDivision: form.dsDivision,
        gnDivision: form.gnDivision.trim() || undefined,
        agroZone: form.agroZone.trim(),
        elevationM: Number(form.elevationM),
        location: {
          type: "Point" as const,
          coordinates: [Number(form.longitude), Number(form.latitude)] as [number, number],
        },
        landSizeAcres: Number(form.landSizeAcres),
        soilType: form.soilType,
        soilPh: Number(form.soilPh),
        waterSource: form.waterSource,
        landType: form.landType,
      };

      if (existingFarm) {
        await apiFetch(`/api/farms/${existingFarm._id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        await apiFetch("/api/farms", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }

      await mutate();
      pushToast({ title: "Farm profile saved to database.", tone: "success" });
    } catch (err) {
      pushToast({
        title: "Could not save farm",
        description: err instanceof Error ? err.message : "Check farm fields.",
        tone: "danger",
      });
    } finally {
      setSaving(false);
    }
  };

  if (refLoading || farmsLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-20 w-full rounded-xl" />
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    );
  }

  if (refError || farmsError) {
    return (
      <ErrorState
        title="Unable to load farm profile"
        message={(farmsError || refError)?.message}
        onRetry={() => mutate()}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Farm Profile"
        description="Configure your administrative division, GPS coordinates, agro-zone, soil classification, and water source."
        badge={
          <StatusPill
            status={existingFarm ? "Saved in Database" : "New Farm Setup"}
            tone={existingFarm ? "success" : "info"}
          />
        }
      />

      {/* Stepper */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {STEPS.map((s) => {
          const isCurrent = step === s.num;
          const isDone = step > s.num;
          return (
            <button
              key={s.num}
              type="button"
              onClick={() => setStep(s.num)}
              className={`p-3 rounded-xl text-left border transition-colors ${
                isCurrent
                  ? "bg-emerald-600 text-white border-emerald-600"
                  : isDone
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
              }`}
            >
              <div className="text-2xs font-medium opacity-80">Step 0{s.num}</div>
              <div className="text-sm font-semibold mt-0.5">{s.label}</div>
            </button>
          );
        })}
      </div>

      <Card className="space-y-6">
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-base font-semibold text-slate-900 pb-3 border-b border-slate-100">
              Farm Identification
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Farm Name" htmlFor="my-farm-name" required>
                <Input
                  id="my-farm-name"
                  placeholder="e.g. Highland Terrace Farm"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </Field>

              <Field label="GN Division (Optional)" htmlFor="my-farm-gn">
                <Input
                  id="my-farm-gn"
                  placeholder="e.g. Kandapola East"
                  value={form.gnDivision}
                  onChange={(e) => setForm({ ...form, gnDivision: e.target.value })}
                />
              </Field>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <h2 className="text-base font-semibold text-slate-900 pb-3 border-b border-slate-100">
              Location & Agro-Ecological Coordinates
            </h2>

            <FarmLocationPicker
              districts={districts}
              selectedDistrictId={form.districtId}
              selectedDsDivision={form.dsDivision}
              agroZone={form.agroZone}
              elevationM={form.elevationM}
              latitude={form.latitude}
              longitude={form.longitude}
              onLocationChange={(loc) => setForm((prev) => ({ ...prev, ...loc }))}
            />

            <div className="space-y-2">
              <span className="text-xs font-medium text-slate-700 block">
                OpenStreetMap Preview (click map to fine-tune GPS pin)
              </span>
              <SriLankaMap
                districts={districts}
                selectedDistrictId={form.districtId}
                farms={typeof form.latitude === "number" && typeof form.longitude === "number" && form.landSizeAcres !== "" ? [
                  {
                    id: existingFarm?._id || "draft",
                    name: form.name || "My Farm",
                    agroZone: form.agroZone,
                    landSizeAcres: Number(form.landSizeAcres),
                    waterSource: form.waterSource,
                    lat: form.latitude,
                    lng: form.longitude,
                  },
                ] : []}
                highlightedFarmId={existingFarm?._id || "draft"}
                onCoordinatePick={(lat, lng) =>
                  setForm((prev) => ({ ...prev, latitude: lat, longitude: lng }))
                }
                className="h-[320px] w-full"
              />
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h2 className="text-base font-semibold text-slate-900 pb-3 border-b border-slate-100">
              Soil Profile & Irrigation
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <Field label="Total Land Size (Acres)" htmlFor="farm-acres" required>
                <Input
                  id="farm-acres"
                  type="number"
                  value={form.landSizeAcres}
                  onChange={(e) => setForm({ ...form, landSizeAcres: e.target.value })}
                />
              </Field>

              <Field label="Land Type" htmlFor="farm-land-type" required>
                <Select
                  id="farm-land-type"
                  value={form.landType}
                  onChange={(e) => setForm({ ...form, landType: e.target.value })}
                >
                  <option value="">{t.common.selectOption}</option>
                  <option value="Upland / Highlands">Upland / Highlands</option>
                  <option value="Lowland (Paddy Field)">Lowland (Paddy Field)</option>
                  <option value="Homegarden">Homegarden</option>
                </Select>
              </Field>

              <Field label="Soil Classification" htmlFor="farm-soil" required>
                <Select
                  id="farm-soil"
                  value={form.soilType}
                  onChange={(e) => setForm({ ...form, soilType: e.target.value })}
                >
                  <option value="">{t.common.selectOption}</option>
                  <option value="Red Yellow Podzolic (RYP)">Red Yellow Podzolic (RYP)</option>
                  <option value="Reddish Brown Earths (RBE)">Reddish Brown Earths (RBE)</option>
                  <option value="Low Humic Gley (LHG)">Low Humic Gley (LHG)</option>
                  <option value="Calcic Red-Yellow Latosols">Calcic Red-Yellow Latosols</option>
                  <option value="Mountain Regosols">Mountain Regosols</option>
                  <option value="Alluvial">Alluvial</option>
                </Select>
              </Field>

              <Field label="Soil pH" htmlFor="farm-ph" required>
                <Input
                  id="farm-ph"
                  type="number"
                  value={form.soilPh}
                  onChange={(e) => setForm({ ...form, soilPh: e.target.value })}
                />
              </Field>

              <div className="sm:col-span-2">
                <Field label="Water Source" htmlFor="farm-water" required>
                  <Select
                    id="farm-water"
                    value={form.waterSource}
                    onChange={(e) => setForm({ ...form, waterSource: e.target.value })}
                  >
                    <option value="">{t.common.selectOption}</option>
                    <option value="Drip / Sprinkler">Drip / Sprinkler</option>
                    <option value="Irrigated (Major Tank)">Irrigated (Major Tank)</option>
                    <option value="Irrigated (Minor Tank / Well)">Irrigated (Minor Tank / Well)</option>
                    <option value="Tube Well">Tube Well</option>
                    <option value="Rainfed">Rainfed</option>
                  </Select>
                </Field>
              </div>
            </div>
          </div>
        )}

        <div className="pt-5 border-t border-slate-100 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {step > 1 ? (
            <Button
              variant="secondary"
              onClick={() => setStep((s) => Math.max(s - 1, 1))}
              leftIcon={<ChevronLeft className="w-4 h-4" aria-hidden="true" />}
            >
              Previous
            </Button>
          ) : (
            <div className="hidden sm:block" />
          )}

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <Button
              variant="secondary"
              loading={saving}
              onClick={handleSave}
              leftIcon={<Save className="w-4 h-4" aria-hidden="true" />}
            >
              Save Farm
            </Button>

            {step < 3 ? (
              <Button
                onClick={() => setStep((s) => Math.min(s + 1, 3))}
                rightIcon={<ChevronRight className="w-4 h-4" aria-hidden="true" />}
              >
                Continue
              </Button>
            ) : (
              <Button
                loading={saving}
                onClick={handleSave}
                leftIcon={<CheckCircle2 className="w-4 h-4" aria-hidden="true" />}
              >
                Save Profile
              </Button>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}
