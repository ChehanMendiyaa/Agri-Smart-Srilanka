"use client";

import React, { useState } from "react";
import { DEMO_FARMS } from "@/lib/data/demoFarms";
import { Plus, CheckCircle2, X } from "lucide-react";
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
    <div className="space-y-6">
      <div className="card border-l-4 border-l-emerald-600 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            My Cultivations
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Track active field plots, growth stages, and expected harvest yields.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="btn-primary shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Plot</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {crops.map((crop, idx) => {
          const pct =
            crop.status === "Harvesting"
              ? "95%"
              : crop.status === "Maturity"
              ? "75%"
              : crop.status === "Flowering"
              ? "50%"
              : "25%";

          return (
            <div key={idx} className="card flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <span className="font-semibold text-sm text-slate-900">{crop.cropName}</span>
                  <span className="badge bg-emerald-50 text-emerald-700">{crop.status}</span>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Area</span>
                    <span className="font-medium text-slate-900">{crop.acres} Acres</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Planted</span>
                    <span className="font-medium text-slate-900">{crop.plantedDate}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Expected Harvest</span>
                    <span className="font-medium text-emerald-700">{crop.expectedHarvestDate}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Est. Yield</span>
                    <span className="font-medium text-slate-900">{formatKg(crop.expectedYieldKg)}</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-1.5">
                  <div className="flex justify-between text-2xs text-slate-400">
                    <span>Vegetative</span>
                    <span>Flowering</span>
                    <span>Harvesting</span>
                  </div>
                  <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-emerald-600 h-full rounded-full" style={{ width: pct }} />
                  </div>
                </div>
              </div>

              <div className="text-xs text-emerald-700 font-medium flex items-center gap-1.5 pt-2">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>Synced with Crop Register</span>
              </div>
            </div>
          );
        })}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 max-w-md w-full p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-semibold text-base text-slate-900">Add Cultivation Plot</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="label">Crop Variety</label>
                <input
                  type="text"
                  value={newCropName}
                  onChange={(e) => setNewCropName(e.target.value)}
                  className="input"
                />
              </div>

              <div>
                <label className="label">Area (Acres)</label>
                <input
                  type="number"
                  step="0.5"
                  value={newAcres}
                  onChange={(e) => setNewAcres(parseFloat(e.target.value) || 1)}
                  className="input"
                />
              </div>

              <div>
                <label className="label">Expected Yield (kg)</label>
                <input
                  type="number"
                  value={newYield}
                  onChange={(e) => setNewYield(parseInt(e.target.value, 10) || 1000)}
                  className="input"
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button type="button" onClick={handleAddCrop} className="btn-primary">
                Add Plot
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
