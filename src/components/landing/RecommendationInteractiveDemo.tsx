"use client";

import React, { useState } from "react";
import { SRI_LANKA_DISTRICTS } from "@/lib/data/sriLankaDistricts";
import { evaluateCropsForFarm, RecommendationResult } from "@/lib/intelligence/cropSuitabilityEngine";
import { ArrowRight, AlertTriangle } from "lucide-react";
import { formatKg } from "@/lib/utils";

export function RecommendationInteractiveDemo() {
  const [selectedDistrictId, setSelectedDistrictId] = useState("nuwara-eliya");
  const [season, setSeason] = useState<"Maha" | "Yala">("Maha");
  const [waterSource, setWaterSource] = useState<
    "Irrigated (Major Tank)" | "Drip / Sprinkler" | "Rainfed"
  >("Drip / Sprinkler");
  const [landType, setLandType] = useState<"Upland / Highlands" | "Lowland (Paddy Field)">(
    "Upland / Highlands"
  );

  const [recommendations, setRecommendations] = useState<RecommendationResult[]>(() =>
    evaluateCropsForFarm({
      districtId: "nuwara-eliya",
      currentSeason: "Maha",
      landSizeAcres: 2.0,
      waterSource: "Drip / Sprinkler",
      landType: "Upland / Highlands",
    })
  );

  const handleEvaluate = () => {
    const res = evaluateCropsForFarm({
      districtId: selectedDistrictId,
      currentSeason: season,
      landSizeAcres: 2.0,
      waterSource,
      landType,
    });
    setRecommendations(res);
  };

  const currentDistrict =
    SRI_LANKA_DISTRICTS.find((d) => d.id === selectedDistrictId) || SRI_LANKA_DISTRICTS[0];

  return (
    <section id="crop-intelligence" className="section border-b border-slate-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="section-header">
          <h2 className="section-title">Location-based crop intelligence</h2>
          <p className="section-subtitle">
            Explore the farm factors a future assessment will use. This demo has no verified crop rules, so it does not issue suitability scores or cultivation advice.
          </p>
        </div>

        <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
          Demonstration data only. District averages cannot establish conditions on an individual farm. Source-reviewed Department of Agriculture rules, soil tests and farm-level water and location details must be connected before recommendations are enabled.
        </div>

        {/* Sandbox Controls */}
        <div className="card mb-8 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
            <div>
              <label className="label">District</label>
              <select
                value={selectedDistrictId}
                onChange={(e) => setSelectedDistrictId(e.target.value)}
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
                onChange={(e) =>
                  setWaterSource(
                    e.target.value as "Irrigated (Major Tank)" | "Drip / Sprinkler" | "Rainfed"
                  )
                }
                className="select"
              >
                <option value="Drip / Sprinkler">Drip / Sprinkler</option>
                <option value="Irrigated (Major Tank)">Irrigated (Major Tank)</option>
                <option value="Rainfed">Rainfed</option>
              </select>
            </div>

            <div>
              <label className="label">Land Type</label>
              <select
                value={landType}
                onChange={(e) =>
                  setLandType(e.target.value as "Upland / Highlands" | "Lowland (Paddy Field)")
                }
                className="select"
              >
                <option value="Upland / Highlands">Upland / Highlands</option>
                <option value="Lowland (Paddy Field)">Lowland (Paddy Field)</option>
              </select>
            </div>

            <div>
              <button
                type="button"
                onClick={handleEvaluate}
                className="btn-primary w-full"
              >
                <span>Evaluate</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-3 text-xs text-slate-500">
            <span>
              Zone: <strong className="text-slate-800">{currentDistrict.agroZones.join(", ")}</strong>
            </span>
            <span>·</span>
            <span>
              Elevation: <strong className="text-slate-800">{currentDistrict.elevationMeters}m</strong>
            </span>
            <span>·</span>
            <span>
              Climate: <strong className="text-slate-800">{currentDistrict.climateZone}</strong>
            </span>
            <span>·</span>
            <span>
              Soil: <strong className="text-slate-800">{currentDistrict.primarySoilTypes[0]}</strong>
            </span>
          </div>
        </div>

        {/* Results Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {recommendations.slice(0, 6).map((item) => {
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
                    {item.oversupplyRisk && (
                      <span className="badge bg-red-50 text-red-700">
                        <AlertTriangle className="w-3 h-3" />
                        Oversupply Risk
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                    {item.explanation}
                  </p>

                  <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-100 text-xs">
                    <div>
                      <span className="text-slate-400 block">Duration</span>
                      <span className="font-medium text-slate-900">{item.cultivationDurationDays}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Water</span>
                      <span className="font-medium text-slate-900">{item.waterRequirement}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Est. Harvest (2 Ac)</span>
                      <span className="font-medium text-slate-900">{item.estimatedHarvestKg === null ? "Not available" : formatKg(item.estimatedHarvestKg)}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Farmgate Price</span>
                      <span className="font-medium text-slate-900">{item.expectedMarketPriceLKR === null ? "Not available" : `Rs. ${item.expectedMarketPriceLKR}/kg`}</span>
                    </div>
                  </div>
                </div>

                {/* Score Bar */}
                <div className="pt-3 border-t border-slate-100 space-y-1.5">
                  <div className="flex justify-between text-xs text-slate-500">
                    <span>Suitability Score</span>
                    <span className="font-medium text-slate-900">{item.suitabilityScore === null ? "Not calculated" : `${item.suitabilityScore}%`}</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-600 rounded-full"
                      style={{ width: `${item.suitabilityScore ?? 0}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
