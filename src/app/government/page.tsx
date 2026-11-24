"use client";

import React, { useState } from "react";
import Link from "next/link";
import { SRI_LANKA_DISTRICTS, DistrictData } from "@/lib/data/sriLankaDistricts";
import { generateNationalDemandForecast } from "@/lib/intelligence/demandForecastingEngine";
import { SriLankaMap } from "@/components/maps/SriLankaMap";
import {
  Shield,
  Users,
  MapPin,
  TrendingUp,
  AlertTriangle,
  Bug,
  CloudRain,
  ChevronRight,
  ArrowRight,
  Download,
  Filter,
} from "lucide-react";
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
  const { summary, cropForecasts } = generateNationalDemandForecast();
  const [selectedDistrict, setSelectedDistrict] = useState<DistrictData>(SRI_LANKA_DISTRICTS[0]);

  // Production breakdown chart
  const districtChartData = summary.districtProductionBreakdown.map((d) => ({
    name: d.district.split(" ")[0],
    "Production (MT)": d.volumeMT,
    share: `${d.sharePercentage}%`,
  }));

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-blue-950 text-white rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-900/80 border border-blue-700 text-xs font-bold text-blue-200 mb-2">
            <Shield className="w-3.5 h-3.5 text-blue-400" />
            <span>Ministry of Agriculture & Department of Agriculture SL</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            National Agricultural Intelligence Command
          </h1>
          <p className="text-slate-300 text-xs sm:text-sm mt-1 max-w-2xl">
            Real-time multi-district agrarian monitoring, seasonal demand forecasting, automated glut suppression, and biosecurity disease surveillance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/government/demand-forecasting"
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition-all flex items-center gap-1.5"
          >
            <TrendingUp className="w-4 h-4" />
            <span>Demand Forecasts</span>
          </Link>
          <button
            onClick={() => alert("Downloading National Maha 2026/27 Agrarian Intelligence Dossier (PDF/CSV)...")}
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-xs transition-all flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" />
            <span>Export Executive Dossier</span>
          </button>
        </div>
      </div>

      {/* 9 Key Macro Dashboard Metrics (Requirement 13) */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
        {/* Metric 1 */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            Registered Farmers
          </span>
          <div className="text-xl font-black text-slate-900 mt-1">142,500</div>
          <span className="text-[10px] text-emerald-700 font-semibold">+3.8% this season</span>
        </div>

        {/* Metric 2 */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            Registered Farms
          </span>
          <div className="text-xl font-black text-slate-900 mt-1">188,400</div>
          <span className="text-[10px] text-slate-500">25 Districts Active</span>
        </div>

        {/* Metric 3 */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            Cultivation Area
          </span>
          <div className="text-xl font-black text-slate-900 mt-1">895,400 Ha</div>
          <span className="text-[10px] text-blue-700 font-semibold">Maha Season Peak</span>
        </div>

        {/* Metric 4 */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            Expected Harvest
          </span>
          <div className="text-xl font-black text-emerald-800 mt-1">
            {formatKg(summary.totalProjectedProductionMT)}
          </div>
          <span className="text-[10px] text-emerald-700 font-semibold">Self-Sufficiency 94%</span>
        </div>

        {/* Metric 5 */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            Predicted Demand
          </span>
          <div className="text-xl font-black text-slate-900 mt-1">
            {formatKg(summary.totalProjectedDemandMT)}
          </div>
          <span className="text-[10px] text-slate-500">National Consumption</span>
        </div>

        {/* Metric 6 */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold text-amber-600 uppercase tracking-wider block">
            Potential Shortages
          </span>
          <div className="text-xl font-black text-amber-700 mt-1">
            {summary.criticalShortageCrops.length} Crops
          </div>
          <span className="text-[10px] text-amber-800 font-semibold">Beans, Big Onion, Chilli</span>
        </div>

        {/* Metric 7 */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold text-red-600 uppercase tracking-wider block">
            Potential Oversupply
          </span>
          <div className="text-xl font-black text-red-700 mt-1">
            {summary.criticalOversupplyCrops.length} Crops
          </div>
          <span className="text-[10px] text-red-700 font-semibold">Carrots, Tomato, Cabbage</span>
        </div>

        {/* Metric 8 */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            Disease Surveillance
          </span>
          <div className="text-xl font-black text-red-600 mt-1">128 Cases</div>
          <span className="text-[10px] text-slate-500">4 Active Bio-Clusters</span>
        </div>

        {/* Metric 9 */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider block">
            Climate Risk Watch
          </span>
          <div className="text-xl font-black text-blue-700 mt-1">4 Districts</div>
          <span className="text-[10px] text-blue-700 font-semibold">Inter-Monsoonal Alerts</span>
        </div>
      </div>

      {/* Main Map & Regional Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Interactive 25-District Agricultural GIS Map */}
        <div className="lg:col-span-7 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-blue-700" />
                <h3 className="font-extrabold text-base text-slate-900">
                  Interactive National Agricultural Map
                </h3>
              </div>
              <p className="text-xs text-slate-500">
                Click any district pin to inspect localized agro-zones, rainfall, elevation and crop distribution
              </p>
            </div>
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
              Active: {selectedDistrict.name}
            </span>
          </div>

          <SriLankaMap
            selectedDistrictId={selectedDistrict.id}
            onDistrictSelect={(d) => setSelectedDistrict(d)}
            className="h-[380px] w-full rounded-2xl"
          />

          <div className="mt-4 p-4 rounded-2xl bg-slate-50 border border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div>
              <span className="text-[10px] text-slate-400 block">District Name</span>
              <span className="font-bold text-slate-900">{selectedDistrict.name} ({selectedDistrict.sinhalaName})</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block">Agro-Ecological Zones</span>
              <span className="font-bold text-blue-800">{selectedDistrict.agroZones.join(", ")}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block">Maha Mean Rainfall</span>
              <span className="font-bold text-slate-900">{selectedDistrict.avgRainfallMahaMm} mm</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block">Primary Soil Profile</span>
              <span className="font-bold text-emerald-800 line-clamp-1">{selectedDistrict.primarySoilTypes[0]}</span>
            </div>
          </div>
        </div>

        {/* Right: Regional Production Volume Chart */}
        <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-extrabold text-base text-slate-900">
                  Regional Production Breakdown (MT)
                </h3>
                <p className="text-xs text-slate-500">Key producing agricultural district clusters</p>
              </div>
            </div>

            <div className="w-full h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={districtChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                  <XAxis dataKey="name" stroke="#64748B" fontSize={11} />
                  <YAxis stroke="#64748B" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0F172A",
                      borderRadius: "12px",
                      color: "#FFFFFF",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="Production (MT)" fill="#1D4ED8" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Critical Policy Action Box */}
            <div className="mt-4 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs space-y-2">
              <div className="font-extrabold text-amber-900 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                <span>Immediate Macro Re-balancing Action Required</span>
              </div>
              <p className="text-amber-800 text-[11px] leading-relaxed">
                Nuwara Eliya carrot acreage has surpassed safety limits (+24%). Automated advisories have been queued to divert incoming Yala planting toward high-deficit crops (Pole Beans and Red Onions).
              </p>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
            <Link
              href="/government/food-waste"
              className="text-xs font-bold text-blue-700 hover:text-blue-800 flex items-center gap-1"
            >
              <span>Food Waste Surveillance Details</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
