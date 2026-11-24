"use client";

import React, { useState } from "react";
import { SRI_LANKA_DISTRICTS } from "@/lib/data/sriLankaDistricts";
import { DEMO_FARMS, DemoFarm } from "@/lib/data/demoFarms";
import { FarmLocationPicker } from "@/components/maps/FarmLocationPicker";
import { SriLankaMap } from "@/components/maps/SriLankaMap";
import {
  MapPin,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Save,
  Sprout,
  Droplets,
  Layers,
  Sparkles,
} from "lucide-react";

export default function MyFarmPage() {
  const [step, setStep] = useState(1);
  const [farmData, setFarmData] = useState<DemoFarm>(DEMO_FARMS[0]);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleNext = () => setStep((s) => Math.min(s + 1, 4));
  const handlePrev = () => setStep((s) => Math.max(s - 1, 1));

  const handleSave = () => {
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 4000);
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold uppercase tracking-wider mb-2">
          <MapPin className="w-3.5 h-3.5" />
          <span>Farm Registry & Agro-Ecological Coordinates</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          My Farm Profile & Multi-Step Registration
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Precision geospatial registration enables exact agro-ecological zone mapping and personalized crop advice.
        </p>
      </div>

      {/* Step Indicator */}
      <div className="grid grid-cols-4 gap-2 sm:gap-4">
        {[
          { num: 1, label: "Farmer Details" },
          { num: 2, label: "GIS Location" },
          { num: 3, label: "Soil & Water" },
          { num: 4, label: "Cultivations" },
        ].map((s) => (
          <button
            key={s.num}
            onClick={() => setStep(s.num)}
            className={`p-3 rounded-2xl text-left border transition-all ${
              step === s.num
                ? "bg-emerald-800 text-white border-emerald-800 shadow-md"
                : step > s.num
                ? "bg-emerald-50 text-emerald-900 border-emerald-200"
                : "bg-white text-slate-400 border-slate-200"
            }`}
          >
            <div className="text-[10px] font-bold uppercase tracking-wider">Step 0{s.num}</div>
            <div className="text-xs sm:text-sm font-bold truncate mt-0.5">{s.label}</div>
          </button>
        ))}
      </div>

      {saveSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-bold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-700" />
          <span>Farm profile successfully updated and synchronized with National Agrarian GIS Database!</span>
        </div>
      )}

      {/* Multi-Step Form Body */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm">
        {step === 1 && (
          <div className="space-y-5">
            <h3 className="text-base font-extrabold text-slate-900 border-b border-slate-100 pb-3">
              Step 1: Farmer & Agrarian Identification
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Farm Name
                </label>
                <input
                  type="text"
                  value={farmData.name}
                  onChange={(e) => setFarmData({ ...farmData, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Farmer Full Name
                </label>
                <input
                  type="text"
                  value={farmData.farmerName}
                  onChange={(e) => setFarmData({ ...farmData, farmerName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Contact Mobile (SMS & Alerts)
                </label>
                <input
                  type="text"
                  value={farmData.farmerPhone}
                  onChange={(e) => setFarmData({ ...farmData, farmerPhone: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Preferred Language
                </label>
                <select className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-slate-50 focus:ring-2 focus:ring-emerald-500">
                  <option>Sinhala (සිංහල)</option>
                  <option>Tamil (தமிழ்)</option>
                  <option>English</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <h3 className="text-base font-extrabold text-slate-900 border-b border-slate-100 pb-3">
              Step 2: Administrative Division & Agro-Ecological Coordinates
            </h3>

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

            <div>
              <span className="text-xs font-semibold text-slate-700 block mb-2">
                Regional Plot Pin on National Map:
              </span>
              <SriLankaMap
                selectedDistrictId={farmData.districtId}
                highlightedFarmId={farmData.id}
                className="h-[300px] w-full rounded-2xl"
              />
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <h3 className="text-base font-extrabold text-slate-900 border-b border-slate-100 pb-3">
              Step 3: Farm Topography, Soil Profile & Water Infrastructure
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Total Land Size (Acres)
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={farmData.landSizeAcres}
                  onChange={(e) =>
                    setFarmData({ ...farmData, landSizeAcres: parseFloat(e.target.value) || 1.0 })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Terrain / Land Type
                </label>
                <select
                  value={farmData.landType}
                  onChange={(e) =>
                    setFarmData({ ...farmData, landType: e.target.value as any })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-slate-50 focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="Upland / Highlands">Upland / Highlands Terraces</option>
                  <option value="Lowland (Paddy Field)">Lowland (Paddy Field Basins)</option>
                  <option value="Homegarden">Homegarden / Integrated Orchard</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Soil Classification
                </label>
                <select
                  value={farmData.soilType}
                  onChange={(e) => setFarmData({ ...farmData, soilType: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-slate-50 focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="Red Yellow Podzolic (RYP)">Red Yellow Podzolic (RYP)</option>
                  <option value="Reddish Brown Earths (RBE)">Reddish Brown Earths (RBE)</option>
                  <option value="Low Humic Gley (LHG)">Low Humic Gley (LHG)</option>
                  <option value="Calcic Red-Yellow Latosols">Calcic Red-Yellow Latosols</option>
                  <option value="Mountain Regosols">Mountain Regosols</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Soil pH (if laboratory tested)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={farmData.soilPh}
                  onChange={(e) =>
                    setFarmData({ ...farmData, soilPh: parseFloat(e.target.value) || 6.2 })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Primary Irrigation / Water Source
                </label>
                <select
                  value={farmData.waterSource}
                  onChange={(e) =>
                    setFarmData({ ...farmData, waterSource: e.target.value as any })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-slate-50 focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="Drip / Sprinkler">Pressurized Drip / Micro-Sprinkler</option>
                  <option value="Irrigated (Major Tank)">Irrigated (Major Tank / Mahaweli Canal)</option>
                  <option value="Irrigated (Minor Tank / Well)">Irrigated (Agro-Well / Village Minor Tank)</option>
                  <option value="Tube Well">Deep Agro-Tube Well</option>
                  <option value="Rainfed">Purely Rainfed (Monsoonal Dependency)</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-5">
            <h3 className="text-base font-extrabold text-slate-900 border-b border-slate-100 pb-3">
              Step 4: Active Cultivations & Seasonal Plan
            </h3>

            <div className="space-y-3">
              {farmData.activeCrops.map((crop, idx) => (
                <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div>
                    <span className="font-bold text-slate-900 text-sm">{crop.cropName}</span>
                    <p className="text-slate-500">
                      Planted on {crop.plantedDate} • Est. Yield: <strong>{crop.expectedYieldKg.toLocaleString()} kg</strong>
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                      {crop.status}
                    </span>
                    <span className="font-bold text-slate-700">{crop.acres} Acres</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action Controls */}
        <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between">
          {step > 1 ? (
            <button
              onClick={handlePrev}
              className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-bold flex items-center gap-1.5"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous Step</span>
            </button>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-3">
            <button
              onClick={handleSave}
              className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5"
            >
              <Save className="w-4 h-4" />
              <span>Save Changes</span>
            </button>

            {step < 4 ? (
              <button
                onClick={handleNext}
                className="px-6 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
              >
                <span>Continue</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleSave}
                className="px-6 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Complete Farm Profile</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
