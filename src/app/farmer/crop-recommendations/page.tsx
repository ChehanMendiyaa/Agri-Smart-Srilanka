"use client";

import React, { useState } from "react";
import { SRI_LANKA_DISTRICTS } from "@/lib/data/sriLankaDistricts";
import { DEMO_FARMS } from "@/lib/data/demoFarms";
import { evaluateCropsForFarm, RecommendationResult } from "@/lib/intelligence/cropSuitabilityEngine";
import {
  Sprout,
  Filter,
  AlertTriangle,
  CheckCircle,
  HelpCircle,
  ShieldAlert,
  ChevronDown,
  Layers,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { formatCurrencyLKR, formatKg } from "@/lib/utils";

export default function CropRecommendationsPage() {
  const currentFarm = DEMO_FARMS[0]; // Nuwara Eliya
  const [districtId, setDistrictId] = useState(currentFarm.districtId);
  const [season, setSeason] = useState<"Maha" | "Yala">("Maha");
  const [waterSource, setWaterSource] = useState(currentFarm.waterSource);
  const [landType, setLandType] = useState(currentFarm.landType);
  const [landSize, setLandSize] = useState(currentFarm.landSizeAcres);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [selectedCropModal, setSelectedCropModal] = useState<RecommendationResult | null>(null);

  const recommendations = evaluateCropsForFarm({
    districtId,
    currentSeason: season,
    landSizeAcres: landSize,
    waterSource,
    landType,
  });

  const filtered = recommendations.filter((r) => {
    if (statusFilter === "ALL") return true;
    return r.suitabilityStatus === statusFilter;
  });

  const selectedDistrict =
    SRI_LANKA_DISTRICTS.find((d) => d.id === districtId) || SRI_LANKA_DISTRICTS[0];

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-emerald-900 to-emerald-800 text-white rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-800/80 border border-emerald-700 text-xs font-bold text-lime-300 mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Department of Agriculture Sri Lanka Formulation</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Location-Based Crop Recommendation Engine
          </h1>
          <p className="text-emerald-100 text-xs sm:text-sm mt-1 max-w-2xl">
            10-Factor Multi-Criteria Agronomic Matrix. Recommends crops matching your agro-ecological zone ({selectedDistrict.agroZones.join(", ")}), elevation ({selectedDistrict.elevationMeters}m), and soil profile while safeguarding against market gluts.
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur-md px-4 py-3 rounded-2xl border border-white/20 text-xs">
          <span className="text-emerald-200 block text-[10px] uppercase font-bold">Evaluated District</span>
          <span className="font-extrabold text-sm text-white">{selectedDistrict.name}</span>
          <span className="text-emerald-200/80 block text-[11px]">{selectedDistrict.climateZone}</span>
        </div>
      </div>

      {/* Farm Evaluation Configuration Strip */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Adjust Farm Parameters for Real-Time Simulation:
          </span>
          <span className="text-xs text-emerald-800 font-semibold">
            {filtered.length} Crops Evaluated
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">District</label>
            <select
              value={districtId}
              onChange={(e) => setDistrictId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium bg-slate-50 focus:ring-2 focus:ring-emerald-500"
            >
              {SRI_LANKA_DISTRICTS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.climateZone})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">Season</label>
            <select
              value={season}
              onChange={(e) => setSeason(e.target.value as any)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium bg-slate-50 focus:ring-2 focus:ring-emerald-500"
            >
              <option value="Maha">Maha Season</option>
              <option value="Yala">Yala Season</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">Water Source</label>
            <select
              value={waterSource}
              onChange={(e) => setWaterSource(e.target.value as any)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium bg-slate-50 focus:ring-2 focus:ring-emerald-500"
            >
              <option value="Drip / Sprinkler">Drip / Micro-Sprinkler</option>
              <option value="Irrigated (Major Tank)">Major Irrigation Tank</option>
              <option value="Tube Well">Agro Tube Well</option>
              <option value="Rainfed">Purely Rainfed</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">Land Size (Acres)</label>
            <input
              type="number"
              step="0.5"
              value={landSize}
              onChange={(e) => setLandSize(parseFloat(e.target.value) || 1)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium bg-slate-50 focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">Status Filter</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium bg-slate-50 focus:ring-2 focus:ring-emerald-500"
            >
              <option value="ALL">All Statuses</option>
              <option value="Highly Suitable">Highly Suitable</option>
              <option value="Suitable">Suitable</option>
              <option value="Conditionally Suitable">Conditionally Suitable</option>
              <option value="Not Recommended">Not Recommended</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((item) => {
          const isHighlySuitable = item.suitabilityStatus === "Highly Suitable";
          const isSuitable = item.suitabilityStatus === "Suitable";
          const isConditional = item.suitabilityStatus === "Conditionally Suitable";

          return (
            <div
              key={item.crop.id}
              className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-lg transition-all flex flex-col justify-between"
            >
              {/* Image banner */}
              <div className="relative h-44 bg-slate-900">
                <img
                  src={item.crop.image}
                  alt={item.crop.name}
                  className="w-full h-full object-cover opacity-90"
                />
                <div className="absolute top-3 left-3 flex flex-col gap-1">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-extrabold shadow-md ${
                      isHighlySuitable
                        ? "bg-emerald-600 text-white"
                        : isSuitable
                        ? "bg-teal-600 text-white"
                        : isConditional
                        ? "bg-amber-600 text-white"
                        : "bg-red-600 text-white"
                    }`}
                  >
                    {item.suitabilityStatus} ({item.suitabilityScore}/100)
                  </span>

                  {item.oversupplyRisk && (
                    <span className="px-2.5 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-bold shadow-md flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" />
                      Oversupply Risk Alert
                    </span>
                  )}
                </div>

                <div className="absolute bottom-2 right-2 bg-slate-950/80 backdrop-blur-sm text-white px-2 py-0.5 rounded text-[10px] font-semibold">
                  {item.crop.category}
                </div>
              </div>

              {/* Card Body */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-extrabold text-base text-slate-900">{item.crop.name}</h3>
                      <p className="text-xs text-slate-500">
                        {item.crop.sinhalaName} • {item.crop.tamilName}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 mt-2 line-clamp-2 leading-relaxed">
                    {item.explanation}
                  </p>

                  {/* Economics Grid */}
                  <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-slate-100 text-xs">
                    <div className="bg-slate-50 p-2 rounded-xl">
                      <span className="block text-[10px] text-slate-400">Est. Harvest ({landSize} Ac)</span>
                      <span className="font-bold text-emerald-800">{formatKg(item.estimatedHarvestKg)}</span>
                    </div>
                    <div className="bg-slate-50 p-2 rounded-xl">
                      <span className="block text-[10px] text-slate-400">Est. Gross Revenue</span>
                      <span className="font-bold text-emerald-800">{formatCurrencyLKR(item.estimatedRevenueLKR)}</span>
                    </div>
                  </div>

                  {/* Alternative crop advice if oversupply risk */}
                  {item.alternativeCrops && item.alternativeCrops.length > 0 && (
                    <div className="mt-3 p-3 rounded-2xl bg-amber-50 border border-amber-200 text-xs space-y-1">
                      <div className="font-bold text-amber-900 flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                        <span>Recommended Alternatives (To Avoid Glut)</span>
                      </div>
                      {item.alternativeCrops.map((alt, i) => (
                        <div key={i} className="text-[11px] text-amber-800">
                          <strong>• {alt.crop.name}:</strong> {alt.reason}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Inspect Breakdown Button */}
                <div className="pt-3 border-t border-slate-100">
                  <button
                    onClick={() => setSelectedCropModal(item)}
                    className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-800 hover:text-emerald-900 text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
                  >
                    <span>View 10-Factor Suitability Breakdown</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 10-Factor Suitability Modal */}
      {selectedCropModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 max-h-[90vh] overflow-y-auto space-y-6 shadow-2xl animate-in zoom-in-95 duration-150">
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                  Detailed Agronomic Suitability Audit
                </span>
                <h3 className="text-xl font-black text-slate-900 mt-0.5">
                  {selectedCropModal.crop.name}
                </h3>
                <p className="text-xs text-slate-500">
                  Evaluated for {selectedDistrict.name} ({selectedDistrict.agroZones.join(", ")}) • {season} Season
                </p>
              </div>
              <button
                onClick={() => setSelectedCropModal(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center font-bold"
              >
                ✕
              </button>
            </div>

            {/* Overall Score Badge */}
            <div className="flex items-center justify-between p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
              <div>
                <span className="text-xs font-semibold text-emerald-800">Overall Suitability Status</span>
                <div className="text-lg font-black text-emerald-950">
                  {selectedCropModal.suitabilityStatus}
                </div>
              </div>
              <div className="text-3xl font-black text-emerald-800">
                {selectedCropModal.suitabilityScore}/100
              </div>
            </div>

            {/* 10 Factors Breakdown */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Evaluated Factor Weights & Agronomic Findings:
              </h4>

              {selectedCropModal.factors.map((f, i) => (
                <div key={i} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                  <div className="flex items-center justify-between font-bold">
                    <span className="text-slate-900">{f.name} (Weight {(f.weight * 100).toFixed(0)}%)</span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] ${
                        f.status === "Optimal"
                          ? "bg-emerald-100 text-emerald-800"
                          : f.status === "Acceptable"
                          ? "bg-teal-100 text-teal-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {f.score}/100 • {f.status}
                    </span>
                  </div>
                  <p className="text-slate-600 text-[11px] leading-relaxed">{f.comment}</p>
                </div>
              ))}
            </div>

            {/* Official Guidance Citation */}
            <div className="p-4 rounded-2xl bg-slate-100 text-xs text-slate-700 space-y-1">
              <span className="font-bold block text-slate-900">Department of Agriculture Reference:</span>
              <p className="text-[11px] text-slate-600">{selectedCropModal.crop.departmentOfAgriGuide}</p>
              <div className="pt-2 text-[10px] text-slate-400">
                Citations: {selectedCropModal.dataSources.join(" • ")}
              </div>
            </div>

            <button
              onClick={() => setSelectedCropModal(null)}
              className="w-full py-3 rounded-xl bg-slate-900 text-white font-bold text-xs hover:bg-slate-800 transition-colors"
            >
              Close Breakdown
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
