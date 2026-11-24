"use client";

import React, { useState } from "react";
import { DEMO_FARMS } from "@/lib/data/demoFarms";
import { Calendar, Plus, Sprout, CheckCircle2, Clock, AlertTriangle } from "lucide-react";
import { formatKg } from "@/lib/utils";

export default function CultivationsPage() {
  const [crops, setCrops] = useState(DEMO_FARMS[0].activeCrops);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCropName, setNewCropName] = useState("Leeks");
  const [newAcres, setNewAcres] = useState(1.0);
  const [newYield, setNewYield] = useState(6000);

  const handleAddCrop = () => {
    setCrops([
      ...crops,
      {
        cropId: "leeks",
        cropName: newCropName,
        acres: newAcres,
        plantedDate: "2026-11-20",
        expectedHarvestDate: "2027-02-28",
        expectedYieldKg: newYield,
        status: "Vegetative",
      },
    ]);
    setShowAddModal(false);
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-emerald-900 to-emerald-800 text-white rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-800/80 border border-emerald-700 text-xs font-bold text-lime-300 mb-2">
            <Calendar className="w-3.5 h-3.5" />
            <span>Maha 2026/27 Active Planting Records</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            My Cultivations & Field Plots
          </h1>
          <p className="text-emerald-100 text-xs sm:text-sm mt-1 max-w-xl">
            Register plot seed varieties, track growth phenology, and synchronize with national supply registers.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-5 py-3 rounded-2xl bg-lime-400 hover:bg-lime-500 text-emerald-950 font-bold text-xs flex items-center gap-2 shadow-md transition-all shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Register New Cultivation Plot</span>
        </button>
      </div>

      {/* Cultivations List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {crops.map((crop, idx) => (
          <div
            key={idx}
            className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between space-y-4"
          >
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <span className="font-extrabold text-slate-900 text-sm">{crop.cropName}</span>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                  {crop.status}
                </span>
              </div>

              <div className="mt-4 space-y-2 text-xs">
                <div className="flex justify-between text-slate-500">
                  <span>Cultivated Area:</span>
                  <span className="font-bold text-slate-800">{crop.acres} Acres</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Planted Date:</span>
                  <span className="font-semibold text-slate-700">{crop.plantedDate}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Expected Harvest:</span>
                  <span className="font-bold text-emerald-800">{crop.expectedHarvestDate}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Est. Yield:</span>
                  <span className="font-bold text-slate-900">{formatKg(crop.expectedYieldKg)}</span>
                </div>
              </div>

              {/* Phenological Progress Bar */}
              <div className="mt-4 pt-3 border-t border-slate-100 space-y-1.5">
                <div className="flex justify-between text-[10px] text-slate-400 font-semibold">
                  <span>Vegetative</span>
                  <span>Flowering</span>
                  <span>Harvesting</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-emerald-600 h-full rounded-full transition-all"
                    style={{
                      width:
                        crop.status === "Harvesting"
                          ? "95%"
                          : crop.status === "Maturity"
                          ? "75%"
                          : crop.status === "Flowering"
                          ? "50%"
                          : "25%",
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="pt-2">
              <span className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Synchronized with National Crop Register</span>
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Modal to Register Cultivation */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-extrabold text-base text-slate-900">Add Cultivation Plot</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="w-7 h-7 rounded-full bg-slate-100 text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Crop Variety</label>
                <input
                  type="text"
                  value={newCropName}
                  onChange={(e) => setNewCropName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Area (Acres)</label>
                <input
                  type="number"
                  step="0.5"
                  value={newAcres}
                  onChange={(e) => setNewAcres(parseFloat(e.target.value) || 1)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Expected Yield (kg)</label>
                <input
                  type="number"
                  value={newYield}
                  onChange={(e) => setNewYield(parseInt(e.target.value) || 1000)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                onClick={handleAddCrop}
                className="px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs"
              >
                Add Cultivation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
