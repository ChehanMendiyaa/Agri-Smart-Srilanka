"use client";

import React, { useState, useMemo } from "react";
import { SRI_LANKA_DISTRICTS } from "@/lib/data/sriLankaDistricts";
import { DEMO_FARMS, DemoFarm } from "@/lib/data/demoFarms";
import { evaluateCropsForFarm, RecommendationResult } from "@/lib/intelligence/cropSuitabilityEngine";
import { AlertTriangle, ArrowRight, X } from "lucide-react";
import { formatCurrencyLKR, formatKg } from "@/lib/utils";

export default function CropRecommendationsPage() {
  const currentFarm = DEMO_FARMS[0];
  const [districtId, setDistrictId] = useState(currentFarm.districtId);
  const [season, setSeason] = useState<"Maha" | "Yala">("Maha");
  const [waterSource, setWaterSource] = useState<DemoFarm["waterSource"]>(currentFarm.waterSource);
  const [landType, setLandType] = useState<DemoFarm["landType"]>(currentFarm.landType);
  const [landSize, setLandSize] = useState(currentFarm.landSizeAcres);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [selectedCropModal, setSelectedCropModal] = useState<RecommendationResult | null>(null);

  const recommendations = useMemo(
    () =>
      evaluateCropsForFarm({
        districtId,
        currentSeason: season,
        landSizeAcres: landSize,
        waterSource,
        landType,
      }),
    [districtId, season, landSize, waterSource, landType]
  );

  const filtered = recommendations.filter((r) =>
    statusFilter === "ALL" ? true : r.suitabilityStatus === statusFilter
  );

  const selectedDistrict =
    SRI_LANKA_DISTRICTS.find((d) => d.id === districtId) || SRI_LANKA_DISTRICTS[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="card border-l-4 border-l-emerald-600 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Crop Recommendations
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Location-aware crop planning preview. Suitability rules and market figures still require source verification.
          </p>
        </div>
        <div className="shrink-0 text-left sm:text-right">
          <span className="text-xs text-slate-500 block">Selected District</span>
          <span className="font-semibold text-sm text-slate-900">
            {selectedDistrict.name} ({selectedDistrict.climateZone})
          </span>
        </div>
      </div>

      {/* Filters */}
      <div className="card space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div>
            <label className="label">District</label>
            <select
              value={districtId}
              onChange={(e) => setDistrictId(e.target.value)}
              className="select"
            >
              {SRI_LANKA_DISTRICTS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.climateZone})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label">Season</label>
            <select
              value={season}
              onChange={(e) => setSeason(e.target.value as "Maha" | "Yala")}
              className="select"
            >
              <option value="Maha">Maha Season</option>
              <option value="Yala">Yala Season</option>
            </select>
          </div>

          <div>
            <label className="label">Water Source</label>
            <select
              value={waterSource}
              onChange={(e) => setWaterSource(e.target.value as DemoFarm["waterSource"])}
              className="select"
            >
              <option value="Drip / Sprinkler">Drip / Sprinkler</option>
              <option value="Irrigated (Major Tank)">Irrigated (Major Tank)</option>
              <option value="Irrigated (Minor Tank / Well)">Minor Tank / Well</option>
              <option value="Tube Well">Tube Well</option>
              <option value="Rainfed">Rainfed</option>
            </select>
          </div>

          <div>
            <label className="label">Land Size (Acres)</label>
            <input
              type="number"
              step="0.5"
              min="0.5"
              value={landSize}
              onChange={(e) => setLandSize(parseFloat(e.target.value) || 1)}
              className="input"
            />
          </div>

          <div>
            <label className="label">Status Filter</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="select"
            >
              <option value="ALL">All ({recommendations.length})</option>
              <option value="Highly Suitable">Highly Suitable</option>
              <option value="Suitable">Suitable</option>
              <option value="Conditionally Suitable">Conditionally Suitable</option>
              <option value="Not Recommended">Not Recommended</option>
              <option value="Insufficient Information">Insufficient Information</option>
            </select>
          </div>
        </div>

        <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span>
            Terrain: <strong className="text-slate-800">{landType}</strong>
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setLandType((prev) =>
                  prev === "Upland / Highlands" ? "Lowland (Paddy Field)" : "Upland / Highlands"
                )
              }
              className="text-emerald-600 font-medium hover:underline"
            >
              Switch to {landType === "Upland / Highlands" ? "Lowland" : "Upland"}
            </button>
          </div>
        </div>
      </div>

      {/* Results Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {filtered.map((item) => {
          const badgeStyle =
            item.suitabilityStatus === "Highly Suitable"
              ? "bg-emerald-50 text-emerald-700"
              : item.suitabilityStatus === "Suitable"
              ? "bg-slate-100 text-slate-700"
              : item.suitabilityStatus === "Conditionally Suitable"
              ? "bg-amber-50 text-amber-700"
              : item.suitabilityStatus === "Not Recommended"
              ? "bg-red-50 text-red-700"
              : "bg-slate-100 text-slate-600";

          return (
            <div key={item.crop.id} className="card flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-base text-slate-900">{item.crop.name}</h3>
                    <p className="text-xs text-slate-500">
                      {item.crop.sinhalaName} · {item.crop.tamilName}
                    </p>
                  </div>
                  <span className={`badge shrink-0 ${badgeStyle}`}>
                    {item.suitabilityScore === null ? "Needs verified data" : `${item.suitabilityScore}/100`}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <span className="badge bg-slate-100 text-slate-600">{item.suitabilityStatus}</span>
                  <span className="badge bg-slate-100 text-slate-600">{item.crop.category}</span>
                  {item.oversupplyRisk && (
                    <span className="badge bg-red-50 text-red-700">
                      <AlertTriangle className="w-3 h-3" />
                      Oversupply Risk
                    </span>
                  )}
                </div>

                {/* Score Bar */}
                <div className="space-y-1">
                  <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-600 rounded-full"
                      style={{ width: `${item.suitabilityScore ?? 0}%` }}
                    />
                  </div>
                </div>

                <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                  {item.explanation}
                </p>

                <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-100 text-xs">
                  <div>
                    <span className="text-slate-400 block">Est. Harvest ({landSize} ac)</span>
                    <span className="font-medium text-slate-900">{item.estimatedHarvestKg === null ? "Not available" : formatKg(item.estimatedHarvestKg)}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Est. Revenue</span>
                    <span className="font-medium text-emerald-700">{item.estimatedRevenueLKR === null ? "Not available" : formatCurrencyLKR(item.estimatedRevenueLKR)}</span>
                  </div>
                </div>

                {item.alternativeCrops && item.alternativeCrops.length > 0 && (
                  <div className="p-3 rounded-lg bg-amber-50/70 border border-amber-200 text-xs space-y-1">
                    <div className="font-medium text-amber-900 flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span>Recommended Alternatives</span>
                    </div>
                    {item.alternativeCrops.map((alt, i) => (
                      <div key={i} className="text-amber-800">
                        <strong>{alt.crop.name}:</strong> {alt.reason}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setSelectedCropModal(item)}
                className="btn-secondary w-full text-xs"
              >
                <span>View Factor Breakdown</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Modal */}
      {selectedCropModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 max-w-2xl w-full p-5 sm:p-6 max-h-[90vh] overflow-y-auto space-y-5">
            <div className="flex items-start justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="text-xs font-medium text-emerald-700">Suitability Breakdown</span>
                <h3 className="text-lg font-bold text-slate-900">{selectedCropModal.crop.name}</h3>
                <p className="text-xs text-slate-500">
                  {selectedDistrict.name} ({selectedDistrict.agroZones.join(", ")}) · {season} Season
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCropModal(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center justify-between p-4 rounded-lg bg-emerald-50 border border-emerald-200">
              <div>
                <span className="text-xs text-emerald-700 block">Status</span>
                <span className="text-base font-semibold text-slate-900">
                  {selectedCropModal.suitabilityStatus}
                </span>
              </div>
              <span className="text-2xl font-bold text-emerald-700">
                {selectedCropModal.suitabilityScore === null ? "Insufficient information" : `${selectedCropModal.suitabilityScore}/100`}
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
                  <p className="text-xs text-slate-500">{f.comment}</p>
                </div>
              ))}
            </div>

            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200/80 text-xs text-slate-600 space-y-1">
              <span className="font-semibold text-slate-900 block">Source status</span>
              <p>This crop catalogue entry is demonstration data. A source-verified Department of Agriculture rule is not connected, so the app withholds suitability scores and yield or price estimates.</p>
            </div>

            <button
              type="button"
              onClick={() => setSelectedCropModal(null)}
              className="btn-secondary w-full"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
