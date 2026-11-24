"use client";

import React, { useState } from "react";
import { SRI_LANKA_DISTRICTS } from "@/lib/data/sriLankaDistricts";
import { SRI_LANKA_CROPS } from "@/lib/data/sriLankaCrops";
import { Database, Plus, Search, Edit2, CheckCircle2 } from "lucide-react";

export default function AdminDatasetsPage() {
  const [tab, setTab] = useState<"districts" | "crops">("districts");
  const [search, setSearch] = useState("");

  const filteredDistricts = SRI_LANKA_DISTRICTS.filter((d) =>
    d.name.toLowerCase().includes(search.toLowerCase())
  );

  const filteredCrops = SRI_LANKA_CROPS.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-purple-950 via-slate-900 to-purple-900 text-white rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-800/80 border border-purple-700 text-xs font-bold text-purple-200 mb-2">
            <Database className="w-3.5 h-3.5" />
            <span>National Agricultural Knowledge Repositories</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Manage Datasets & Suitability Rules
          </h1>
          <p className="text-purple-100 text-xs sm:text-sm mt-1 max-w-xl">
            Configure agro-ecological zone boundaries, soil suitability matrix rules, and Department of Agriculture agronomic guidelines.
          </p>
        </div>
      </div>

      {/* Tabs & Search */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setTab("districts")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              tab === "districts"
                ? "bg-purple-800 text-white shadow-sm"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            25 Sri Lankan Districts ({SRI_LANKA_DISTRICTS.length})
          </button>
          <button
            onClick={() => setTab("crops")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              tab === "crops"
                ? "bg-purple-800 text-white shadow-sm"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            National Crop Matrix ({SRI_LANKA_CROPS.length})
          </button>
        </div>

        <div className="relative max-w-xs w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
          <input
            type="text"
            placeholder="Search dataset..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-purple-500"
          />
        </div>
      </div>

      {/* Datasets View */}
      {tab === "districts" ? (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-3 px-5">District</th>
                  <th className="py-3 px-4">Province</th>
                  <th className="py-3 px-4">Agro-Ecological Zones</th>
                  <th className="py-3 px-4">Climate Zone</th>
                  <th className="py-3 px-4">Elevation</th>
                  <th className="py-3 px-4">Maha Rain</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredDistricts.map((d) => (
                  <tr key={d.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3.5 px-5 font-bold text-slate-900">
                      {d.name} <span className="text-[10px] text-slate-400 block">{d.sinhalaName}</span>
                    </td>
                    <td className="py-3.5 px-4">{d.province}</td>
                    <td className="py-3.5 px-4 font-mono text-purple-900">{d.agroZones.join(", ")}</td>
                    <td className="py-3.5 px-4 font-semibold">{d.climateZone}</td>
                    <td className="py-3.5 px-4">{d.elevationMeters}m</td>
                    <td className="py-3.5 px-4">{d.avgRainfallMahaMm} mm</td>
                    <td className="py-3.5 px-5 text-right">
                      <button
                        onClick={() => alert(`Editing agronomic parameters for ${d.name}...`)}
                        className="text-purple-700 hover:text-purple-900 font-bold"
                      >
                        Edit Rule
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-3 px-5">Crop Name</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Agro-Zones</th>
                  <th className="py-3 px-4">Duration</th>
                  <th className="py-3 px-4">Yield / Acre</th>
                  <th className="py-3 px-4">Bench Price</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredCrops.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3.5 px-5 font-bold text-slate-900">
                      {c.name} <span className="text-[10px] text-slate-400 block">{c.sinhalaName}</span>
                    </td>
                    <td className="py-3.5 px-4">{c.category}</td>
                    <td className="py-3.5 px-4 font-mono text-purple-900">{c.suitableAgroZones.join(", ")}</td>
                    <td className="py-3.5 px-4">{c.durationDays.min}-{c.durationDays.max} d</td>
                    <td className="py-3.5 px-4 font-bold text-emerald-800">{c.avgYieldPerAcreKg.toLocaleString()} kg</td>
                    <td className="py-3.5 px-4 font-bold">Rs. {c.currentWholesalePriceLKR}</td>
                    <td className="py-3.5 px-5 text-right">
                      <button
                        onClick={() => alert(`Editing agronomic suitability matrix for ${c.name}...`)}
                        className="text-purple-700 hover:text-purple-900 font-bold"
                      >
                        Edit Matrix
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
