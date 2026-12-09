"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import useSWR from "swr";
import { AlertTriangle, ArrowRight, Sprout } from "lucide-react";
import { apiFetch, swrFetcher } from "@/lib/client/fetcher";
import { formatCurrencyLKR, formatKg } from "@/lib/utils";
import { useLanguage } from "@/components/shared/LanguageContext";
import type { RecommendationResult } from "@/lib/shared/cropTypes";
import type { DistrictOption } from "@/components/maps/FarmLocationPicker";
import {
  Button,
  Card,
  PageHeader,
  StatusPill,
  SourceBadge,
  Field,
  Input,
  Select,
  Modal,
  EmptyState,
  ErrorState,
  Skeleton,
  useToast,
  CropImage,
} from "@/components/ui";

interface FarmSummary {
  _id: string;
  name: string;
  districtId: string;
  agroZone: string;
  elevationM: number;
  soilType: string;
  soilPh: number;
  waterSource: string;
  landType: string;
  landSizeAcres: number;
}

export default function CropRecommendationsPage() {
  const router = useRouter();
  const { t } = useLanguage();
  const { pushToast } = useToast();

  const { data: refData } = useSWR<{ districts: DistrictOption[] }>("/api/reference", swrFetcher);
  const { data: farmsData } = useSWR<{ farms: FarmSummary[] }>("/api/farms", swrFetcher);

  const districts = refData?.districts || [];
  const savedFarm = farmsData?.farms?.[0] || null;

  const [districtId, setDistrictId] = useState("");
  const [season, setSeason] = useState<"Maha" | "Yala" | "">("");
  const [waterSource, setWaterSource] = useState("");
  const [landType, setLandType] = useState("");
  const [landSize, setLandSize] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [recommendations, setRecommendations] = useState<RecommendationResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedCropModal, setSelectedCropModal] = useState<RecommendationResult | null>(null);
  const [startingCropId, setStartingCropId] = useState<string | null>(null);

  useEffect(() => {
    if (savedFarm) {
      setDistrictId(savedFarm.districtId);
      setWaterSource(savedFarm.waterSource);
      setLandType(savedFarm.landType);
      setLandSize(String(savedFarm.landSizeAcres));
    }
  }, [savedFarm]);

  const fetchRecommendations = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<{ recommendations: RecommendationResult[] }>(
        "/api/crop-recommendation",
        {
          method: "POST",
          body: JSON.stringify({
            districtId,
            agroZone: savedFarm?.districtId === districtId ? savedFarm.agroZone : undefined,
            elevationM: savedFarm?.districtId === districtId ? savedFarm.elevationM : undefined,
            soilType: savedFarm?.districtId === districtId ? savedFarm.soilType : undefined,
            soilPh: savedFarm?.districtId === districtId ? savedFarm.soilPh : undefined,
            waterSource,
            landSizeAcres: Number(landSize),
            currentSeason: season as "Maha" | "Yala",
            landType,
          }),
        }
      );
      setRecommendations(data.recommendations || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not evaluate crop recommendations.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!districtId || !season || !waterSource || !landType || !landSize || Number(landSize) <= 0) {
      setRecommendations([]);
      setLoading(false);
      setError(null);
      return;
    }
    fetchRecommendations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [districtId, season, waterSource, landType, landSize]);

  const handleStartCultivation = async (item: RecommendationResult) => {
    if (!savedFarm) {
      pushToast({
        title: "Register a farm first",
        description: "Save your farm in My Farm before creating a cultivation plot.",
        tone: "warning",
      });
      router.push("/farmer/my-farm");
      return;
    }

    setStartingCropId(item.crop.id);
    try {
      const planted = new Date();
      const avgDuration = Math.round(
        (item.crop.durationDays.min + item.crop.durationDays.max) / 2
      );
      const harvest = new Date(planted.getTime() + avgDuration * 86400_000);

      await apiFetch("/api/cultivations", {
        method: "POST",
        body: JSON.stringify({
          farmId: savedFarm._id,
          cropId: item.crop.id,
          acres: Math.min(Number(landSize), savedFarm.landSizeAcres),
          plantedDate: planted.toISOString().slice(0, 10),
          expectedHarvestDate: harvest.toISOString().slice(0, 10),
          status: "Planned",
        }),
      });
      pushToast({
        title: `Started ${item.crop.name} cultivation`,
        description: "Added to My Cultivations and national supply projection.",
        tone: "success",
      });
      setSelectedCropModal(null);
      router.push("/farmer/cultivations");
    } catch (err) {
      pushToast({
        title: "Could not start cultivation",
        description: err instanceof Error ? err.message : "Plot limit or date error.",
        tone: "danger",
      });
    } finally {
      setStartingCropId(null);
    }
  };

  const filtered = recommendations.filter((r) =>
    statusFilter === "ALL" ? true : r.suitabilityStatus === statusFilter
  );

  const selectedDistrict = districts.find((d) => d.id === districtId);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Crop Recommendations"
        description="Multi-factor location, agro-zone, soil, water, and national demand evaluation from database records."
        badge={
          selectedDistrict ? (
            <StatusPill status={`${selectedDistrict.name} · ${selectedDistrict.climateZone}`} tone="info" />
          ) : undefined
        }
      />

      <Card className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <Field label="District" htmlFor="rec-district">
            <Select
              id="rec-district"
              value={districtId}
              onChange={(e) => setDistrictId(e.target.value)}
            >
              <option value="">Select a district</option>
              {districts.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.climateZone})
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Season" htmlFor="rec-season">
            <Select
              id="rec-season"
              value={season}
              onChange={(e) => setSeason(e.target.value as "Maha" | "Yala")}
            >
              <option value="">Select a season</option>
              <option value="Maha">Maha Season</option>
              <option value="Yala">Yala Season</option>
            </Select>
          </Field>

          <Field label="Water Source" htmlFor="rec-water">
            <Select
              id="rec-water"
              value={waterSource}
              onChange={(e) => setWaterSource(e.target.value)}
            >
              <option value="">Select a water source</option>
              <option value="Drip / Sprinkler">Drip / Sprinkler</option>
              <option value="Irrigated (Major Tank)">Irrigated (Major Tank)</option>
              <option value="Irrigated (Minor Tank / Well)">Minor Tank / Well</option>
              <option value="Tube Well">Tube Well</option>
              <option value="Rainfed">Rainfed</option>
            </Select>
          </Field>

          <Field label="Land Size (Acres)" htmlFor="rec-acres">
            <Input
              id="rec-acres"
              type="number"
              step="any"
              value={landSize}
              onChange={(e) => setLandSize(e.target.value)}
            />
          </Field>

          <Field label="Land Type" htmlFor="rec-land-type">
            <Select id="rec-land-type" value={landType} onChange={(e) => setLandType(e.target.value)}>
              <option value="">Select a land type</option>
              <option value="Upland / Highlands">Upland / Highlands</option>
              <option value="Lowland (Paddy Field)">Lowland (Paddy Field)</option>
            </Select>
          </Field>

          <Field label="Status Filter" htmlFor="rec-status">
            <Select
              id="rec-status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">All ({recommendations.length})</option>
              <option value="Highly Suitable">Highly Suitable</option>
              <option value="Suitable">Suitable</option>
              <option value="Conditionally Suitable">Conditionally Suitable</option>
              <option value="Not Recommended">Not Recommended</option>
            </Select>
          </Field>
        </div>

        <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
          <span>
            Terrain: <strong className="text-slate-900">{landType}</strong>
            {savedFarm && ` · Prefilled from ${savedFarm.name}`}
          </span>
        </div>
      </Card>

      {!districtId || !season || !waterSource || !landType || !landSize ? (
        <EmptyState title="Complete the farm details" description="Select a district, season, water source, land type and land size to view recommendations." />
      ) : loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-64 rounded-xl" />
          ))}
        </div>
      ) : error ? (
        <ErrorState title="Evaluation failed" message={error} onRetry={fetchRecommendations} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No matching crops"
          description="Try changing the suitability status filter or season."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {filtered.map((item) => (
            <Card key={item.crop.id} className="flex flex-col justify-between space-y-4 group overflow-hidden hover-lift">
              <div className="space-y-3">
                <CropImage variant="banner" cropId={item.crop.id} alt={item.crop.name} className="-mx-5 -mt-5 mb-1 w-auto h-40" />
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-base text-slate-900">{item.crop.name}</h3>
                    <p className="text-xs text-slate-500">
                      {item.crop.sinhalaName} · {item.crop.tamilName}
                    </p>
                  </div>
                  <StatusPill
                    status={
                      item.suitabilityScore !== null ? `${item.suitabilityScore}/100` : t.common.unverified
                    }
                  />
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <StatusPill status={item.suitabilityStatus} />
                  <SourceBadge
                    source={item.source}
                    asOfDate={item.asOfDate}
                    verified={item.verified}
                  />
                  {item.oversupplyRisk && (
                    <StatusPill status="Oversupply Risk" tone="danger" />
                  )}
                </div>

                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 rounded-full"
                    style={{ width: `${item.suitabilityScore ?? 0}%` }}
                  />
                </div>

                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                  {item.explanation}
                </p>

                <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-100 text-xs">
                  <div>
                    <span className="text-slate-500 block">Est. Harvest ({landSize} ac)</span>
                    <span className="font-medium text-slate-900">
                      {item.estimatedHarvestKg === null ? t.common.unverified : formatKg(item.estimatedHarvestKg)}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Est. Revenue</span>
                    <span className="font-medium text-emerald-700">
                      {item.estimatedRevenueLKR === null
                        ? t.common.unverified
                        : formatCurrencyLKR(item.estimatedRevenueLKR)}
                    </span>
                  </div>
                </div>

                {item.alternativeCrops.length > 0 && (
                  <div className="p-3 rounded-lg bg-amber-50/70 border border-amber-200 text-xs space-y-1">
                    <div className="font-medium text-amber-900 flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" aria-hidden="true" />
                      <span>Recommended Alternatives</span>
                    </div>
                    {item.alternativeCrops.map((alt) => (
                      <div key={alt.cropId} className="text-amber-800">
                        <strong>{alt.cropName}:</strong> {alt.reason}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  className="flex-1"
                  onClick={() => setSelectedCropModal(item)}
                  rightIcon={<ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />}
                >
                  Factors
                </Button>
                <Button
                  size="sm"
                  className="flex-1"
                  loading={startingCropId === item.crop.id}
                  onClick={() => handleStartCultivation(item)}
                  leftIcon={<Sprout className="w-3.5 h-3.5" aria-hidden="true" />}
                >
                  Start Cultivation
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(selectedCropModal)}
        onClose={() => setSelectedCropModal(null)}
        title={selectedCropModal ? `${selectedCropModal.crop.name} — Suitability Breakdown` : ""}
        description={
          selectedDistrict
            ? `${selectedDistrict.name} (${selectedDistrict.agroZones.join(", ")}) · ${season} Season`
            : undefined
        }
      >
        {selectedCropModal && (
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-lg bg-emerald-50 border border-emerald-200">
              <div>
                <span className="text-xs text-emerald-700 block">Overall Status</span>
                <span className="text-base font-semibold text-slate-900">
                  {selectedCropModal.suitabilityStatus}
                </span>
              </div>
              <span className="text-2xl font-bold text-emerald-700">
                {selectedCropModal.suitabilityScore ?? "—"}/100
              </span>
            </div>

            <div className="space-y-2.5">
              {selectedCropModal.factors.map((f, i) => (
                <div key={i} className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span className="text-slate-900">
                      {f.name} ({(f.weight * 100).toFixed(0)}%)
                    </span>
                    <span className="text-slate-700">
                      {f.score}/100 · {f.status}
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-600 rounded-full" style={{ width: `${f.score}%` }} />
                  </div>
                  <p className="text-xs text-slate-600">{f.comment}</p>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="secondary" onClick={() => setSelectedCropModal(null)}>
                Close
              </Button>
              <Button
                loading={startingCropId === selectedCropModal.crop.id}
                onClick={() => handleStartCultivation(selectedCropModal)}
              >
                Start Cultivation
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
