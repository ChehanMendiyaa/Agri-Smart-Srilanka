"use client";

import React, { useState, useMemo } from "react";
import { generateNationalDemandForecast } from "@/lib/intelligence/demandForecastingEngine";
import { Download } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { formatKg } from "@/lib/utils";

export default function GovernmentDemandForecastingPage() {
  const { summary, cropForecasts } = useMemo(() => generateNationalDemandForecast(), []);
  const [filterCategory, setFilterCategory] = useState<string>("ALL");

  const filtered = cropForecasts.filter((c) =>
    filterCategory === "ALL" ? true : c.category === filterCategory
  );

  const chartData = filtered.map((c) => ({
    name: c.cropName.split(" ")[0],
    Demand: c.currentNationalDemandMT,
    Supply: c.projectedNationalSupplyMT,
  }));

  return (
    <div className="space-y-6">
      <div className="card border-l-4 border-l-blue-600 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            National Demand Forecasting
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Illustrative sample series for {summary.season}; no verified national data feed is connected.
          </p>
        </div>

        <button
          type="button"
          onClick={() => alert("Exporting National Forecast Dataset...")}
          className="btn bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 text-xs sm:text-sm shrink-0"
        >
          <Download className="w-4 h-4" />
          <span>Export Data</span>
        </button>
      </div>

      <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
        <strong>DEMO DATA — NOT OFFICIAL STATISTICS.</strong> Demand, supply, shortage and oversupply figures on this page are synthetic interface examples with no verified source coverage. Do not use them for production, procurement or policy decisions.
      </div>

      {/* Chart */}
      <div className="card space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold text-base text-slate-900">
              Commodity Supply vs. Demand (MT)
            </h2>
            <p className="text-xs text-slate-500">
              Demo values only · source data and uncertainty coverage are not available
            </p>
          </div>

          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="select sm:w-56"
          >
            <option value="ALL">All Categories</option>
            <option value="Paddy">Paddy / Rice</option>
            <option value="Up-Country Vegetable">Up-Country Vegetables</option>
            <option value="Low-Country Vegetable">Low-Country Vegetables</option>
            <option value="Grain & Legume">Grains & Legumes</option>
          </select>
        </div>

        <div className="w-full h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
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
              <Legend wrapperStyle={{ fontSize: "12px" }} />
              <Bar dataKey="Demand" fill="#2563eb" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Supply" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Allocation Directives */}
      <div className="card p-0 overflow-hidden">
        <div className="p-5 border-b border-slate-100">
          <h2 className="font-semibold text-base text-slate-900">
            Illustrative Sample Signals
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Not official advisories. Connect verified data before using this view operationally.
          </p>
        </div>

        <div className="divide-y divide-slate-100">
          {filtered.map((item) => (
            <div
              key={item.cropId}
              className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-sm text-slate-900">{item.cropName}</span>
                  <span
                    className={`badge ${
                      item.status.includes("Glut") || item.status.includes("Oversupply")
                        ? "bg-red-50 text-red-700"
                        : item.status.includes("Shortage")
                        ? "bg-amber-50 text-amber-700"
                        : "bg-emerald-50 text-emerald-700"
                    }`}
                  >
                    {item.status} (
                    {item.gapPercentage > 0
                      ? `+${item.gapPercentage}% Shortage`
                      : `${item.gapPercentage}% Surplus`}
                    )
                  </span>
                </div>
                <p className="text-xs text-slate-600 max-w-2xl leading-relaxed">
                  {item.recommendation}
                </p>
              </div>

              <div className="shrink-0 flex md:flex-col items-center md:items-end gap-4 md:gap-0.5 text-xs">
                <span className="font-semibold text-slate-900">
                  Demand: {formatKg(item.currentNationalDemandMT)}
                </span>
                <span className="text-slate-500">
                  Supply: {formatKg(item.projectedNationalSupplyMT)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
