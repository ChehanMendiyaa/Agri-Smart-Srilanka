"use client";

import React, { useState } from "react";
import { SRI_LANKA_DISTRICTS } from "@/lib/data/sriLankaDistricts";
import { SRI_LANKA_CROPS } from "@/lib/data/sriLankaCrops";
import { Search } from "lucide-react";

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
    <div className="space-y-6">
      <div className="card border-l-4 border-l-violet-600">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Datasets & Suitability Rules
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Manage Sri Lankan district agro-zones, soil parameters, and DOA crop thresholds.
        </p>
      </div>

      {/* Tabs & Search */}
      <div className="card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTab("districts")}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors ${
              tab === "districts"
                ? "bg-violet-600 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            Districts ({SRI_LANKA_DISTRICTS.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("crops")}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors ${
              tab === "crops"
                ? "bg-violet-600 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            Crops ({SRI_LANKA_CROPS.length})
          </button>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input pl-9"
          />
        </div>
      </div>

      {/* Table / Cards */}
      <div className="card p-0 overflow-hidden">
        {tab === "districts" ? (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4 font-medium">District</th>
                    <th className="py-3 px-4 font-medium">Province</th>
                    <th className="py-3 px-4 font-medium">Agro-Zones</th>
                    <th className="py-3 px-4 font-medium">Climate</th>
                    <th className="py-3 px-4 font-medium">Elevation</th>
                    <th className="py-3 px-4 font-medium">Maha Rain</th>
                    <th className="py-3 px-4 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredDistricts.map((d) => (
                    <tr key={d.id} className="hover:bg-slate-50/60">
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-900">{d.name}</div>
                        <div className="text-2xs text-slate-400">{d.sinhalaName}</div>
                      </td>
                      <td className="py-3 px-4 text-slate-600">{d.province}</td>
                      <td className="py-3 px-4 font-mono text-violet-700">{d.agroZones.join(", ")}</td>
                      <td className="py-3 px-4 text-slate-700">{d.climateZone}</td>
                      <td className="py-3 px-4 text-slate-700">{d.elevationMeters}m</td>
                      <td className="py-3 px-4 text-slate-700">{d.avgRainfallMahaMm} mm</td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => alert(`Editing parameters for ${d.name}`)}
                          className="text-violet-600 hover:underline font-medium"
                        >
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="md:hidden divide-y divide-slate-100">
              {filteredDistricts.map((d) => (
                <div key={d.id} className="p-4 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold text-sm text-slate-900">{d.name}</div>
                    <div className="text-xs text-slate-500">
                      {d.province} · {d.agroZones.join(", ")} · {d.elevationMeters}m
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => alert(`Editing ${d.name}`)}
                    className="btn-secondary text-xs py-1.5 px-3"
                  >
                    Edit
                  </button>
                </div>
              ))}
            </div>
          </>
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4 font-medium">Crop</th>
                    <th className="py-3 px-4 font-medium">Category</th>
                    <th className="py-3 px-4 font-medium">Agro-Zones</th>
                    <th className="py-3 px-4 font-medium">Duration</th>
                    <th className="py-3 px-4 font-medium">Yield / Acre</th>
                    <th className="py-3 px-4 font-medium">Price</th>
                    <th className="py-3 px-4 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredCrops.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50/60">
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-900">{c.name}</div>
                        <div className="text-2xs text-slate-400">{c.sinhalaName}</div>
                      </td>
                      <td className="py-3 px-4 text-slate-600">{c.category}</td>
                      <td className="py-3 px-4 font-mono text-violet-700">
                        {c.suitableAgroZones.join(", ")}
                      </td>
                      <td className="py-3 px-4 text-slate-700">
                        {c.durationDays.min}–{c.durationDays.max}d
                      </td>
                      <td className="py-3 px-4 font-medium text-emerald-700">
                        {c.avgYieldPerAcreKg.toLocaleString()} kg
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-900">
                        Rs. {c.currentWholesalePriceLKR}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => alert(`Editing matrix for ${c.name}`)}
                          className="text-violet-600 hover:underline font-medium"
                        >
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="md:hidden divide-y divide-slate-100">
              {filteredCrops.map((c) => (
                <div key={c.id} className="p-4 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold text-sm text-slate-900">{c.name}</div>
                    <div className="text-xs text-slate-500">
                      {c.category} · Rs. {c.currentWholesalePriceLKR}/kg
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => alert(`Editing ${c.name}`)}
                    className="btn-secondary text-xs py-1.5 px-3"
                  >
                    Edit
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
