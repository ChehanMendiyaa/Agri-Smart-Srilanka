"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { SRI_LANKA_DISTRICTS, DistrictData } from "@/lib/data/sriLankaDistricts";
import { generateNationalDemandForecast } from "@/lib/intelligence/demandForecastingEngine";
import { SriLankaMap } from "@/components/maps/SriLankaMap";
import { TrendingUp, AlertTriangle, MapPin, ChevronRight, Download } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { formatKg } from "@/lib/utils";

export default function GovernmentDashboardPage() {
  const { summary } = useMemo(() => generateNationalDemandForecast(), []);
  const [selectedDistrict, setSelectedDistrict] = useState<DistrictData>(SRI_LANKA_DISTRICTS[0]);

  const districtChartData = summary.districtProductionBreakdown.map((d) => ({
    name: d.district.split(" ")[0],
    "Production (MT)": d.volumeMT,
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="card border-l-4 border-l-blue-600 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="badge bg-amber-50 text-amber-800 mb-1.5">DEMO DATA</span>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            National Agricultural Command
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Preview of regional monitoring and reporting. No verified government dataset is connected.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/government/demand-forecasting"
            className="btn bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 text-xs sm:text-sm"
          >
            <TrendingUp className="w-4 h-4" />
            <span>Demand Forecasts</span>
          </Link>
          <button
            type="button"
            onClick={() => alert("Exporting National Maha 2026/27 Dossier...")}
            className="btn-secondary text-xs sm:text-sm"
          >
            <Download className="w-4 h-4" />
            <span>Export Dossier</span>
          </button>
        </div>
      </div>

      <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
        <strong>DEMONSTRATION VALUES — NOT OFFICIAL STATISTICS.</strong> Farmer counts, farm counts, cultivated area, forecast totals, disease reports and climate watches below are illustrative only. This portal is not an authorized Department of Agriculture system.
      </div>

      {/* Key Macro Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <div className="stat-card">
          <span className="stat-label">Registered Farmers</span>
          <span className="stat-value text-xl">142,500</span>
          <span className="text-xs text-emerald-600 font-medium">+3.8% season</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Registered Farms</span>
          <span className="stat-value text-xl">188,400</span>
          <span className="text-xs text-slate-500">25 Districts</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Cultivation Area</span>
          <span className="stat-value text-xl">895,400 Ha</span>
          <span className="text-xs text-blue-600 font-medium">Maha Peak</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Expected Harvest</span>
          <span className="stat-value text-xl text-emerald-600">
            {formatKg(summary.totalProjectedProductionMT)}
          </span>
          <span className="text-xs text-slate-500">Self-Sufficiency 94%</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Predicted Demand</span>
          <span className="stat-value text-xl">
            {formatKg(summary.totalProjectedDemandMT)}
          </span>
          <span className="text-xs text-slate-500">National target</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Shortages</span>
          <span className="stat-value text-xl text-amber-600">
            {summary.criticalShortageCrops.length} Crops
          </span>
          <span className="text-xs text-slate-500">Beans, Big Onion, Chilli</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Oversupply Risk</span>
          <span className="stat-value text-xl text-red-600">
            {summary.criticalOversupplyCrops.length} Crops
          </span>
          <span className="text-xs text-slate-500">Carrot, Tomato</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Disease Cases</span>
          <span className="stat-value text-xl text-red-600">128</span>
          <span className="text-xs text-slate-500">4 Active clusters</span>
        </div>

        <div className="stat-card col-span-2 sm:col-span-1">
          <span className="stat-label">Climate Watches</span>
          <span className="stat-value text-xl text-blue-600">4 Districts</span>
          <span className="text-xs text-slate-500">Monsoonal alerts</span>
        </div>
      </div>

      {/* Map & Production Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 card space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-semibold text-base text-slate-900 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-blue-600" />
                <span>National Agricultural GIS Map</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Select any district pin to inspect agro-zones, rainfall, and soil profile
              </p>
            </div>
            <span className="badge bg-slate-100 text-slate-700 shrink-0">
              {selectedDistrict.name}
            </span>
          </div>

          <SriLankaMap
            selectedDistrictId={selectedDistrict.id}
            onDistrictSelect={(d) =>
              setSelectedDistrict((prev) => ({
                ...prev,
                ...d,
                climateZone: d.climateZone as typeof prev.climateZone,
              }))
            }
            className="h-[360px] w-full"
          />

          <div className="pt-3 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div>
              <span className="text-slate-400 block">District</span>
              <span className="font-medium text-slate-900">{selectedDistrict.name}</span>
            </div>
            <div>
              <span className="text-slate-400 block">Agro-Zones</span>
              <span className="font-medium text-blue-700">{selectedDistrict.agroZones.join(", ")}</span>
            </div>
            <div>
              <span className="text-slate-400 block">Maha Rainfall</span>
              <span className="font-medium text-slate-900">{selectedDistrict.avgRainfallMahaMm} mm</span>
            </div>
            <div>
              <span className="text-slate-400 block">Primary Soil</span>
              <span className="font-medium text-slate-900 truncate block">
                {selectedDistrict.primarySoilTypes[0]}
              </span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 card flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div>
              <h2 className="font-semibold text-base text-slate-900">
                Regional Production Breakdown (MT)
              </h2>
              <p className="text-xs text-slate-500">Synthetic sample breakdown; no verified production source connected</p>
            </div>

            <div className="w-full h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={districtChartData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                  <YAxis stroke="#64748b" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "8px",
                      border: "1px solid #e2e8f0",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="Production (MT)" fill="#2563eb" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="p-3.5 rounded-lg bg-amber-50/70 border border-amber-200 text-xs space-y-1">
              <div className="font-semibold text-amber-900 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Re-balancing Advisory</span>
              </div>
              <p className="text-amber-800 leading-relaxed">
                Sample alert only. No verified acreage, demand or crop-allocation dataset is connected; no planting directive has been issued.
              </p>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100">
            <Link
              href="/government/food-waste"
              className="text-xs font-medium text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
            >
              <span>Food Waste & Surplus Interventions</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
