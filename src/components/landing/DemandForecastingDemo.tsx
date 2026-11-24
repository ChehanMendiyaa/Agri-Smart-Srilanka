"use client";

import React, { useState } from "react";
import { generateNationalDemandForecast } from "@/lib/intelligence/demandForecastingEngine";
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

export function DemandForecastingDemo() {
  const { summary, cropForecasts } = generateNationalDemandForecast();
  const [selectedCropId, setSelectedCropId] = useState("carrot-nuwaraeliya");

  const selectedCrop = cropForecasts.find((c) => c.cropId === selectedCropId) || cropForecasts[0];

  const comparisonData = cropForecasts.slice(0, 7).map((c) => ({
    name: c.cropName.split(" ")[0],
    Demand: c.currentNationalDemandMT,
    Supply: c.projectedNationalSupplyMT,
  }));

  return (
    <section id="national-demand" className="section border-b border-slate-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="section-header mb-0">
          <h2 className="section-title">National Demand & Production Forecasting</h2>
          <p className="section-subtitle">
            Macro-level supply and demand projections across 25 districts to prevent seasonal gluts and shortages.
          </p>
        </div>

        {/* KPI Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="stat-card">
            <span className="stat-label">Forecast Season</span>
            <span className="stat-value text-xl">{summary.season}</span>
            <span className="text-xs text-slate-500">25 Districts</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Cultivated Area</span>
            <span className="stat-value text-xl">
              {(summary.totalCultivatedHectares / 1000).toFixed(0)}k Ha
            </span>
            <span className="text-xs text-slate-500">Lowland & Highland</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Self-Sufficiency</span>
            <span className="stat-value text-xl text-emerald-600">
              {summary.nationalSelfSufficiencyRate}%
            </span>
            <span className="text-xs text-slate-500">National baseline</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Active Alerts</span>
            <span className="stat-value text-xl text-amber-600">
              {summary.criticalShortageCrops.length + summary.criticalOversupplyCrops.length}
            </span>
            <span className="text-xs text-slate-500">Glut & shortage flags</span>
          </div>
        </div>

        {/* National Gap Chart */}
        <div className="card space-y-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Demand vs. Projected Supply (MT)
            </h3>
            <p className="text-xs text-slate-500">
              Expected national harvest yields compared against domestic demand
            </p>
          </div>

          <div className="w-full h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: "8px",
                    border: "1px solid #e2e8f0",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Bar dataKey="Demand" fill="#059669" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Supply" fill="#94a3b8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 12-Month Crop Trajectory */}
        <div className="card space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                12-Month Trajectory: {selectedCrop.cropName}
              </h3>
              <p className="text-xs text-slate-500">Monthly supply volume and wholesale price estimate</p>
            </div>
            <select
              value={selectedCropId}
              onChange={(e) => setSelectedCropId(e.target.value)}
              className="select sm:w-64"
            >
              {cropForecasts.map((c) => (
                <option key={c.cropId} value={c.cropId}>
                  {c.cropName} ({c.status})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={selectedCrop.monthlyTrend} margin={{ top: 5, right: 15, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="month" stroke="#64748b" fontSize={11} />
                  <YAxis yAxisId="left" stroke="#059669" fontSize={11} />
                  <YAxis yAxisId="right" orientation="right" stroke="#d97706" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "8px",
                      border: "1px solid #e2e8f0",
                      fontSize: "12px",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "11px" }} />
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="projectedSupplyMT"
                    name="Supply (MT)"
                    stroke="#059669"
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="estPriceLKR"
                    name="Price (Rs/kg)"
                    stroke="#d97706"
                    strokeWidth={2}
                    strokeDasharray="4 4"
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="lg:col-span-4 p-4 rounded-lg bg-slate-50 border border-slate-200/80 space-y-3 text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200/80">
                <span className="text-slate-500 font-medium">Status</span>
                <span
                  className={`badge ${
                    selectedCrop.status.includes("Glut") || selectedCrop.status.includes("Oversupply")
                      ? "bg-red-50 text-red-700"
                      : selectedCrop.status.includes("Shortage")
                      ? "bg-amber-50 text-amber-700"
                      : "bg-emerald-50 text-emerald-700"
                  }`}
                >
                  {selectedCrop.status}
                </span>
              </div>

              <div>
                <span className="font-medium text-slate-900 block mb-1">Advisory</span>
                <p className="text-slate-600 leading-relaxed">{selectedCrop.recommendation}</p>
              </div>

              <div className="pt-2 border-t border-slate-200/80 space-y-1">
                <span className="font-medium text-slate-900 block">Top Districts</span>
                {selectedCrop.topProducingDistricts.map((d, i) => (
                  <div key={i} className="flex justify-between text-slate-600">
                    <span>{d.district}</span>
                    <span className="font-medium text-slate-900">{formatKg(d.volumeMT)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
