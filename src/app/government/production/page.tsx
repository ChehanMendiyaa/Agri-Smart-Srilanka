"use client";

import React from "react";
import { SRI_LANKA_CROPS } from "@/lib/data/sriLankaCrops";
import { SRI_LANKA_DISTRICTS } from "@/lib/data/sriLankaDistricts";
import { Sprout, Filter, Download } from "lucide-react";

export default function GovernmentProductionPage() {
  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-blue-950 text-white rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-900/80 border border-blue-700 text-xs font-bold text-blue-200 mb-2">
            <Sprout className="w-3.5 h-3.5" />
            <span>Official Sri Lanka Department of Agriculture Crop Registers</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Crop Production & Cultivation Registers
          </h1>
          <p className="text-slate-300 text-xs sm:text-sm mt-1 max-w-xl">
            National register of cultivated crops, agronomic duration thresholds, and certified seed varieties.
          </p>
        </div>

        <button
          onClick={() => alert("Exporting National Agricultural Crop Registry (.csv)...")}
          className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-2 shadow-md transition-all shrink-0"
        >
          <Download className="w-4 h-4" />
          <span>Export Crop Catalog</span>
        </button>
      </div>

      {/* Crops Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="font-extrabold text-base text-slate-900">
              National Strategic Agricultural Crops ({SRI_LANKA_CROPS.length})
            </h3>
            <p className="text-xs text-slate-500">
              Standardized with Bathalagoda, Mahailluppallama, and Sita Eliya research guidelines
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-3 px-5">Crop Name</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Suitable Agro-Zones</th>
                <th className="py-3 px-4">Duration</th>
                <th className="py-3 px-4">Avg Yield / Acre</th>
                <th className="py-3 px-4">National Demand</th>
                <th className="py-3 px-5 text-right">Wholesale Benchmark</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {SRI_LANKA_CROPS.map((crop) => (
                <tr key={crop.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3.5 px-5">
                    <span className="font-bold text-slate-900 block">{crop.name}</span>
                    <span className="text-[10px] text-slate-400">{crop.sinhalaName} • {crop.tamilName}</span>
                  </td>
                  <td className="py-3.5 px-4 font-medium text-slate-600">{crop.category}</td>
                  <td className="py-3.5 px-4 font-mono text-[11px] text-blue-800">
                    {crop.suitableAgroZones.join(", ")}
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-slate-800">
                    {crop.durationDays.min}-{crop.durationDays.max} days
                  </td>
                  <td className="py-3.5 px-4 font-bold text-emerald-800">
                    {crop.avgYieldPerAcreKg.toLocaleString()} kg
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        crop.nationalDemandStatus === "Severe Shortage"
                          ? "bg-amber-100 text-amber-800"
                          : crop.nationalDemandStatus === "Oversupply Risk"
                          ? "bg-red-100 text-red-800"
                          : "bg-emerald-100 text-emerald-800"
                      }`}
                    >
                      {crop.nationalDemandStatus}
                    </span>
                  </td>
                  <td className="py-3.5 px-5 text-right font-black text-slate-900 text-sm">
                    Rs. {crop.currentWholesalePriceLKR} / kg
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
