"use client";

import React from "react";
import { SRI_LANKA_CROPS } from "@/lib/data/sriLankaCrops";
import { Download } from "lucide-react";

export default function GovernmentProductionPage() {
  return (
    <div className="space-y-6">
      <div className="card border-l-4 border-l-blue-600 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Crop Production Registers
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Illustrative crop catalogue preview. Yield, suitability, demand and price fields are not verified.
          </p>
        </div>

        <button
          type="button"
          onClick={() => alert("Exporting National Crop Registry (.csv)...")}
          className="btn bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 text-xs sm:text-sm shrink-0"
        >
          <Download className="w-4 h-4" />
          <span>Export Catalog</span>
        </button>
      </div>

      <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
        <strong>DEMO DATA — NOT OFFICIAL REGISTRY.</strong> This sample catalogue is not a Department of Agriculture recommendation or production register. Crop rules, yields and prices require source-level review before use.
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
              <tr>
                <th className="py-3 px-4 font-medium">Crop</th>
                <th className="py-3 px-4 font-medium">Category</th>
                <th className="py-3 px-4 font-medium">Agro-Zones</th>
                <th className="py-3 px-4 font-medium">Duration</th>
                <th className="py-3 px-4 font-medium">Avg Yield / Acre</th>
                <th className="py-3 px-4 font-medium">Demand</th>
                <th className="py-3 px-4 font-medium text-right">Wholesale</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {SRI_LANKA_CROPS.map((crop) => (
                <tr key={crop.id} className="hover:bg-slate-50/60">
                  <td className="py-3 px-4">
                    <div className="font-medium text-slate-900">{crop.name}</div>
                    <div className="text-2xs text-slate-400">
                      {crop.sinhalaName} · {crop.tamilName}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-slate-600">{crop.category}</td>
                  <td className="py-3 px-4 font-mono text-blue-700">
                    {crop.suitableAgroZones.join(", ")}
                  </td>
                  <td className="py-3 px-4 text-slate-700">
                    {crop.durationDays.min}–{crop.durationDays.max} d
                  </td>
                  <td className="py-3 px-4 font-medium text-emerald-700">
                    {crop.avgYieldPerAcreKg.toLocaleString()} kg
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`badge ${
                        crop.nationalDemandStatus === "Severe Shortage"
                          ? "bg-amber-50 text-amber-700"
                          : crop.nationalDemandStatus === "Oversupply Risk"
                          ? "bg-red-50 text-red-700"
                          : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {crop.nationalDemandStatus}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-semibold text-slate-900">
                    Rs. {crop.currentWholesalePriceLKR}/kg
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden divide-y divide-slate-100">
          {SRI_LANKA_CROPS.map((crop) => (
            <div key={crop.id} className="p-4 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-semibold text-sm text-slate-900">{crop.name}</div>
                  <div className="text-xs text-slate-500">{crop.category}</div>
                </div>
                <span
                  className={`badge ${
                    crop.nationalDemandStatus === "Severe Shortage"
                      ? "bg-amber-50 text-amber-700"
                      : crop.nationalDemandStatus === "Oversupply Risk"
                      ? "bg-red-50 text-red-700"
                      : "bg-emerald-50 text-emerald-700"
                  }`}
                >
                  {crop.nationalDemandStatus}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-2 text-xs">
                <div>
                  <span className="text-slate-400 block">Zones</span>
                  <span className="font-mono text-blue-700">{crop.suitableAgroZones.slice(0, 2).join(", ")}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Yield/Ac</span>
                  <span className="font-medium text-slate-900">{crop.avgYieldPerAcreKg.toLocaleString()} kg</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Price</span>
                  <span className="font-semibold text-slate-900">Rs. {crop.currentWholesalePriceLKR}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
