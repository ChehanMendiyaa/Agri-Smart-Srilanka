"use client";

import React, { useState } from "react";
import { generateNationalDemandForecast } from "@/lib/intelligence/demandForecastingEngine";
import { TrendingUp, AlertTriangle, CheckCircle, BarChart3, Filter, Download } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";
import { formatKg } from "@/lib/utils";

export default function GovernmentDemandForecastingPage() {
  const { summary, cropForecasts } = generateNationalDemandForecast();
  const [filterCategory, setFilterCategory] = useState<string>("ALL");

  const filtered = cropForecasts.filter((c) => {
    if (filterCategory === "ALL") return true;
    return c.category === filterCategory;
  });

  const chartData = filtered.map((c) => ({
    name: c.cropName.split(" ")[0],
    "Predicted Demand (MT)": c.currentNationalDemandMT,
    "Expected Supply (MT)": c.projectedNationalSupplyMT,
    gapMT: c.gapMT,
  }));

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-blue-950 text-white rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-900/80 border border-blue-700 text-xs font-bold text-blue-200 mb-2">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Macro-Econometric Demand & Supply Algorithm</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            National Demand & Production Gap Forecasting
          </h1>
          <p className="text-slate-300 text-xs sm:text-sm mt-1 max-w-xl">
            Simulating national consumption, import quotas, and regional farmgate production targets for {summary.season}.
          </p>
        </div>

        <button
          onClick={() => alert("Exporting National Supply/Demand Gap Dataset (.xlsx)...")}
          className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-2 shadow-md transition-all shrink-0"
        >
          <Download className="w-4 h-4" />
          <span>Export Forecast Data</span>
        </button>
      </div>

      {/* Filter and Chart */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-extrabold text-base text-slate-900">
              National Commodity Supply vs Demand Analysis (MT)
            </h3>
            <p className="text-xs text-slate-500">
              Positive gap indicates national deficit; negative gap indicates market glut
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold bg-slate-50 focus:ring-2 focus:ring-blue-500"
            >
              <option value="ALL">All Categories</option>
              <option value="Paddy">Paddy / Rice</option>
              <option value="Up-Country Vegetable">Up-Country Vegetables</option>
              <option value="Low-Country Vegetable">Low-Country Vegetables</option>
              <option value="Grain & Legume">Grains & Legumes</option>
            </select>
          </div>
        </div>

        <div className="w-full h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 20, right: 30, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
              <XAxis dataKey="name" stroke="#64748B" fontSize={12} />
              <YAxis stroke="#64748B" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#0F172A",
                  borderRadius: "12px",
                  color: "#FFFFFF",
                  fontSize: "12px",
                }}
              />
              <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "10px" }} />
              <Bar dataKey="Predicted Demand (MT)" fill="#1E3A8A" radius={[6, 6, 0, 0]} />
              <Bar dataKey="Expected Supply (MT)" fill="#10B981" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Strategic Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <h3 className="font-extrabold text-base text-slate-900">
            Government Crop Allocation Directives
          </h3>
          <p className="text-xs text-slate-500">
            Advisories automatically broadcast to Agrarian Service Centres and Extension Officers
          </p>
        </div>

        <div className="divide-y divide-slate-100 text-xs">
          {filtered.map((item) => (
            <div key={item.cropId} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-sm text-slate-900">{item.cropName}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      item.status.includes("Glut") || item.status.includes("Oversupply")
                        ? "bg-red-100 text-red-800"
                        : item.status.includes("Shortage")
                        ? "bg-amber-100 text-amber-800"
                        : "bg-emerald-100 text-emerald-800"
                    }`}
                  >
                    {item.status} ({item.gapPercentage > 0 ? `+${item.gapPercentage}% Shortage` : `${item.gapPercentage}% Surplus`})
                  </span>
                </div>
                <p className="text-slate-600 max-w-2xl leading-relaxed text-[11px]">
                  {item.recommendation}
                </p>
              </div>

              <div className="shrink-0 flex items-center gap-4 text-right">
                <div>
                  <span className="font-bold text-slate-900 block">
                    Demand: {formatKg(item.currentNationalDemandMT)}
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Supply: {formatKg(item.projectedNationalSupplyMT)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
