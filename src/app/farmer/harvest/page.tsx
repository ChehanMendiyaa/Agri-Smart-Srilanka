"use client";

import React, { useState } from "react";
import { DEMO_HARVEST_LISTINGS, HarvestListing } from "@/lib/data/demoFarms";
import { Plus, MapPin, X } from "lucide-react";
import { formatKg } from "@/lib/utils";

export default function HarvestManagementPage() {
  const [listings, setListings] = useState<HarvestListing[]>(DEMO_HARVEST_LISTINGS);
  const [showModal, setShowModal] = useState(false);
  const [cropName, setCropName] = useState("Carrot (New Kuroda)");
  const [quantityKg, setQuantityKg] = useState(5000);
  const [expectedDate, setExpectedDate] = useState("2026-12-25");
  const [askingPrice, setAskingPrice] = useState(150);
  const [grade, setGrade] = useState<HarvestListing["qualityGrade"]>(
    "Grade A (Export / Supermarket)"
  );

  const handleCreateListing = () => {
    const newListing: HarvestListing = {
      id: `hl-${Date.now()}`,
      farmId: "farm-ne-01",
      farmName: "Pidurutalagala Highland Organic Agro",
      farmerName: "K. B. Gamini Jayasinghe",
      farmerPhone: "+94 77 123 4567",
      district: "Nuwara Eliya",
      cropId: "carrot-nuwaraeliya",
      cropName,
      quantityKg,
      expectedDate,
      askingPricePerKgLKR: askingPrice,
      qualityGrade: grade,
      status: "Available",
      photo:
        "https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?auto=format&fit=crop&w=800&q=80",
    };
    setListings([newListing, ...listings]);
    setShowModal(false);
  };

  return (
    <div className="space-y-6">
      <div className="card border-l-4 border-l-emerald-600 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Harvest Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Publish upcoming harvest batches 2–4 weeks ahead for forward contracting with commercial buyers.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="btn-primary shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Publish Harvest</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {listings.map((item) => (
          <div key={item.id} className="card p-0 overflow-hidden flex flex-col justify-between">
            <div className="relative h-40 bg-slate-100">
              <img src={item.photo} alt={item.cropName} className="w-full h-full object-cover" />
              <div className="absolute top-3 left-3">
                <span
                  className={`badge ${
                    item.status === "Available"
                      ? "bg-emerald-600 text-white"
                      : "bg-amber-600 text-white"
                  }`}
                >
                  {item.status}
                </span>
              </div>
            </div>

            <div className="p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-base text-slate-900">{item.cropName}</h3>
                  <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>
                      {item.farmName} ({item.district})
                    </span>
                  </p>
                  <span className="badge bg-slate-100 text-slate-600 mt-2">{item.qualityGrade}</span>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-bold text-base text-slate-900">
                    Rs. {item.askingPricePerKgLKR}
                  </div>
                  <div className="text-xs text-slate-400">/ kg asking</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200/70 text-xs">
                <div>
                  <span className="text-slate-500 block">Expected Batch</span>
                  <span className="font-semibold text-emerald-700">{formatKg(item.quantityKg)}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Harvest Date</span>
                  <span className="font-semibold text-slate-900">{item.expectedDate}</span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span>{item.farmerPhone}</span>
                <span className="text-emerald-700 font-medium">Visible to Buyers</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 max-w-md w-full p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-semibold text-base text-slate-900">Publish Upcoming Harvest</h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="p-1 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="label">Crop</label>
                <input
                  type="text"
                  value={cropName}
                  onChange={(e) => setCropName(e.target.value)}
                  className="input"
                />
              </div>

              <div>
                <label className="label">Expected Volume (kg)</label>
                <input
                  type="number"
                  value={quantityKg}
                  onChange={(e) => setQuantityKg(parseInt(e.target.value, 10) || 1000)}
                  className="input"
                />
              </div>

              <div>
                <label className="label">Harvest Date</label>
                <input
                  type="date"
                  value={expectedDate}
                  onChange={(e) => setExpectedDate(e.target.value)}
                  className="input"
                />
              </div>

              <div>
                <label className="label">Asking Price (Rs/kg)</label>
                <input
                  type="number"
                  value={askingPrice}
                  onChange={(e) => setAskingPrice(parseInt(e.target.value, 10) || 100)}
                  className="input"
                />
              </div>

              <div>
                <label className="label">Quality Grade</label>
                <select
                  value={grade}
                  onChange={(e) => setGrade(e.target.value as HarvestListing["qualityGrade"])}
                  className="select"
                >
                  <option value="Grade A (Export / Supermarket)">Grade A (Export / Supermarket)</option>
                  <option value="Grade B (Standard Market)">Grade B (Standard Market)</option>
                  <option value="Grade C (Processing)">Grade C (Processing)</option>
                </select>
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">
                Cancel
              </button>
              <button type="button" onClick={handleCreateListing} className="btn-primary">
                Publish
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
