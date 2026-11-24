"use client";

import React, { useState } from "react";
import { DEMO_FARMS, DemoFarm } from "@/lib/data/demoFarms";
import { FarmLocationPicker } from "@/components/maps/FarmLocationPicker";
import { SriLankaMap } from "@/components/maps/SriLankaMap";
import { CheckCircle2, ChevronRight, ChevronLeft, Save } from "lucide-react";

const STEPS = [
  { num: 1, label: "Details" },
  { num: 2, label: "Location" },
  { num: 3, label: "Soil & Water" },
  { num: 4, label: "Cultivations" },
];

export default function MyFarmPage() {
  const [step, setStep] = useState(1);
  const [farmData, setFarmData] = useState<DemoFarm>(DEMO_FARMS[0]);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSave = () => {
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 4000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          My Farm Profile
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Configure administrative division, coordinates, soil classification, and water source.
        </p>
      </div>

      {/* Stepper */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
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
                  : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50"
              }`}
            >
              <div className="text-2xs font-medium opacity-80">Step 0{s.num}</div>
              <div className="text-sm font-semibold mt-0.5">{s.label}</div>
            </button>
          );
        })}
      </div>

      {saveSuccess && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Farm profile updated successfully.</span>
        </div>
      )}

      {/* Step Content */}
      <div className="card p-5 sm:p-6 space-y-6">
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-base font-semibold text-slate-900 pb-3 border-b border-slate-100">
              Farmer & Farm Details
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Farm Name</label>
                <input
                  type="text"
                  value={farmData.name}
                  onChange={(e) => setFarmData({ ...farmData, name: e.target.value })}
                  className="input"
                />
              </div>
              <div>
                <label className="label">Farmer Full Name</label>
                <input
                  type="text"
                  value={farmData.farmerName}
                  onChange={(e) => setFarmData({ ...farmData, farmerName: e.target.value })}
                  className="input"
                />
              </div>
              <div>
                <label className="label">Contact Mobile</label>
                <input
                  type="text"
                  value={farmData.farmerPhone}
                  onChange={(e) => setFarmData({ ...farmData, farmerPhone: e.target.value })}
                  className="input"
                />
              </div>
              <div>
                <label className="label">Preferred Language</label>
                <select className="select">
                  <option>Sinhala (සිංහල)</option>
                  <option>Tamil (தமிழ்)</option>
                  <option>English</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <h2 className="text-base font-semibold text-slate-900 pb-3 border-b border-slate-100">
              Location & Agro-Ecological Coordinates
            </h2>

            <FarmLocationPicker
              selectedDistrictId={farmData.districtId}
              selectedDsDivision={farmData.dsDivision}
              onLocationChange={(loc) => {
                setFarmData({
                  ...farmData,
                  districtId: loc.districtId,
                  districtName: loc.districtName,
                  dsDivision: loc.dsDivision,
                  agroZone: loc.agroZone,
                  elevationMeters: loc.elevationMeters,
                  coordinates: loc.coordinates,
                });
              }}
            />

            <div className="space-y-2">
              <span className="label">OpenStreetMap Location Preview</span>
              <SriLankaMap
                selectedDistrictId={farmData.districtId}
                highlightedFarmId={farmData.id}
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
              <div>
                <label className="label">Total Land Size (Acres)</label>
                <input
                  type="number"
                  step="0.5"
                  value={farmData.landSizeAcres}
                  onChange={(e) =>
                    setFarmData({ ...farmData, landSizeAcres: parseFloat(e.target.value) || 1.0 })
                  }
                  className="input"
                />
              </div>

              <div>
                <label className="label">Land Type</label>
                <select
                  value={farmData.landType}
                  onChange={(e) =>
                    setFarmData({
                      ...farmData,
                      landType: e.target.value as DemoFarm["landType"],
                    })
                  }
                  className="select"
                >
                  <option value="Upland / Highlands">Upland / Highlands</option>
                  <option value="Lowland (Paddy Field)">Lowland (Paddy Field)</option>
                  <option value="Homegarden">Homegarden</option>
                </select>
              </div>

              <div>
                <label className="label">Soil Classification</label>
                <select
                  value={farmData.soilType}
                  onChange={(e) => setFarmData({ ...farmData, soilType: e.target.value })}
                  className="select"
                >
                  <option value="Red Yellow Podzolic (RYP)">Red Yellow Podzolic (RYP)</option>
                  <option value="Reddish Brown Earths (RBE)">Reddish Brown Earths (RBE)</option>
                  <option value="Low Humic Gley (LHG)">Low Humic Gley (LHG)</option>
                  <option value="Calcic Red-Yellow Latosols">Calcic Red-Yellow Latosols</option>
                  <option value="Mountain Regosols">Mountain Regosols</option>
                </select>
              </div>

              <div>
                <label className="label">Soil pH</label>
                <input
                  type="number"
                  step="0.1"
                  value={farmData.soilPh}
                  onChange={(e) =>
                    setFarmData({ ...farmData, soilPh: parseFloat(e.target.value) || 6.2 })
                  }
                  className="input"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="label">Water Source</label>
                <select
                  value={farmData.waterSource}
                  onChange={(e) =>
                    setFarmData({
                      ...farmData,
                      waterSource: e.target.value as DemoFarm["waterSource"],
                    })
                  }
                  className="select"
                >
                  <option value="Drip / Sprinkler">Drip / Sprinkler</option>
                  <option value="Irrigated (Major Tank)">Irrigated (Major Tank)</option>
                  <option value="Irrigated (Minor Tank / Well)">Irrigated (Minor Tank / Well)</option>
                  <option value="Tube Well">Tube Well</option>
                  <option value="Rainfed">Rainfed</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <h2 className="text-base font-semibold text-slate-900 pb-3 border-b border-slate-100">
              Active Cultivations
            </h2>
            <div className="space-y-3">
              {farmData.activeCrops.map((crop, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-lg bg-slate-50/70 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="font-medium text-sm text-slate-900">{crop.cropName}</div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      Planted {crop.plantedDate} · Est. Yield {crop.expectedYieldKg.toLocaleString()} kg
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="badge bg-emerald-50 text-emerald-700">{crop.status}</span>
                    <span className="text-xs font-medium text-slate-700">{crop.acres} Acres</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer Controls */}
        <div className="pt-5 border-t border-slate-100 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(s - 1, 1))}
              className="btn-secondary"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>
          ) : (
            <div className="hidden sm:block" />
          )}

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <button type="button" onClick={handleSave} className="btn-secondary">
              <Save className="w-4 h-4" />
              <span>Save</span>
            </button>

            {step < 4 ? (
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(s + 1, 4))}
                className="btn-primary"
              >
                <span>Continue</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button type="button" onClick={handleSave} className="btn-primary">
                <CheckCircle2 className="w-4 h-4" />
                <span>Save Profile</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
