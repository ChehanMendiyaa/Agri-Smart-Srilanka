"use client";

import React, { useState } from "react";
import { DEMO_HARVEST_LISTINGS, HarvestListing } from "@/lib/data/demoFarms";
import { Package, Plus, CheckCircle, Clock, MapPin, DollarSign, UploadCloud } from "lucide-react";
import { formatCurrencyLKR, formatKg } from "@/lib/utils";

export default function HarvestManagementPage() {
  const [listings, setListings] = useState<HarvestListing[]>(DEMO_HARVEST_LISTINGS);
  const [showModal, setShowModal] = useState(false);
  const [cropName, setCropName] = useState("Carrot (New Kuroda)");
  const [quantityKg, setQuantityKg] = useState(5000);
  const [expectedDate, setExpectedDate] = useState("2026-12-25");
  const [askingPrice, setAskingPrice] = useState(150);
  const [grade, setGrade] = useState<HarvestListing["qualityGrade"]>("Grade A (Export / Supermarket)");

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
      photo: "https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?auto=format&fit=crop&w=800&q=80",
    };
    setListings([newListing, ...listings]);
    setShowModal(false);
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-emerald-900 to-emerald-800 text-white rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-800/80 border border-emerald-700 text-xs font-bold text-lime-300 mb-2">
            <Package className="w-3.5 h-3.5" />
            <span>Forward Market Integration</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Upcoming Harvest Management
          </h1>
          <p className="text-emerald-100 text-xs sm:text-sm mt-1 max-w-xl">
            Register expected harvest batches 2 to 4 weeks prior to cutting. Commercial buyers and exporters can bid and reserve produce in advance.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="px-5 py-3 rounded-2xl bg-lime-400 hover:bg-lime-500 text-emerald-950 font-bold text-xs flex items-center gap-2 shadow-md transition-all shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Publish Upcoming Harvest</span>
        </button>
      </div>

      {/* Harvest Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {listings.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
          >
            <div className="relative h-44 bg-slate-900">
              <img src={item.photo} alt={item.cropName} className="w-full h-full object-cover" />
              <div className="absolute top-3 left-3">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold shadow-md ${
                    item.status === "Available"
                      ? "bg-emerald-600 text-white"
                      : "bg-amber-600 text-white"
                  }`}
                >
                  {item.status}
                </span>
              </div>
              <div className="absolute bottom-3 left-3 bg-slate-950/80 backdrop-blur-md px-2.5 py-1 rounded text-white text-[11px] font-semibold">
                {item.qualityGrade}
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-extrabold text-base text-slate-900">{item.cropName}</h3>
                    <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-emerald-700" />
                      <span>{item.farmName} ({item.district})</span>
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="font-black text-slate-900 text-base">
                      Rs. {item.askingPricePerKgLKR}
                    </span>
                    <span className="text-[10px] text-slate-400 block">/ kg asking</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 mt-4 p-3 rounded-2xl bg-slate-50 border border-slate-100 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Expected Batch</span>
                    <span className="font-extrabold text-emerald-800 text-sm">
                      {formatKg(item.quantityKg)}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Harvest Date</span>
                    <span className="font-bold text-slate-800 text-sm">{item.expectedDate}</span>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500">Contact: <strong>{item.farmerPhone}</strong></span>
                <span className="text-emerald-700 font-bold">Matching Active Buyers</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Publish Harvest Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-extrabold text-base text-slate-900">Publish Upcoming Harvest</h3>
              <button
                onClick={() => setShowModal(false)}
                className="w-7 h-7 rounded-full bg-slate-100 text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Crop</label>
                <input
                  type="text"
                  value={cropName}
                  onChange={(e) => setCropName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Expected Batch Volume (kg)</label>
                <input
                  type="number"
                  value={quantityKg}
                  onChange={(e) => setQuantityKg(parseInt(e.target.value) || 1000)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Expected Harvest Date</label>
                <input
                  type="date"
                  value={expectedDate}
                  onChange={(e) => setExpectedDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Target Farm-Gate Price (Rs/kg)</label>
                <input
                  type="number"
                  value={askingPrice}
                  onChange={(e) => setAskingPrice(parseInt(e.target.value) || 100)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Quality Grade</label>
                <select
                  value={grade}
                  onChange={(e) => setGrade(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-slate-50 focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="Grade A (Export / Supermarket)">Grade A (Export / Supermarket)</option>
                  <option value="Grade B (Standard Market)">Grade B (Standard Market)</option>
                  <option value="Grade C (Processing)">Grade C (Processing)</option>
                </select>
              </div>
            </div>

            <div className="pt-3 flex justify-end gap-2">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateListing}
                className="px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs"
              >
                Publish Harvest Listing
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
