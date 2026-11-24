"use client";

import React from "react";
import { SriLankaMap } from "@/components/maps/SriLankaMap";

const ALERTS = [
  {
    id: "ca-1",
    district: "Nuwara Eliya & Badulla",
    risk: "Flood & Slope Saturation Alert",
    level: "High",
    rainfallForecastMm: 145,
    impact:
      "Risk of erosion on terraced potato and leek plots. Drainage berm reinforcement advised.",
  },
  {
    id: "ca-2",
    district: "Hambantota & Monaragala",
    risk: "Dry Spell & Evaporation Warning",
    level: "Moderate",
    rainfallForecastMm: 6,
    impact: "Prolonged dry weather. Mahaweli water rationing schedule initiated for Yala prep.",
  },
  {
    id: "ca-3",
    district: "Anuradhapura & Polonnaruwa",
    risk: "Favourable Inter-Monsoon",
    level: "Low",
    rainfallForecastMm: 35,
    impact: "Ideal paddy tillering conditions. Major tank capacities at 88%.",
  },
];

export default function GovernmentClimateMonitoringPage() {
  return (
    <div className="space-y-6">
      <div className="card border-l-4 border-l-blue-600">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Climate & Flood Monitoring
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Monsoonal troughs, flood risks, and moisture stress monitoring across 25 districts.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 card space-y-3">
          <div>
            <h2 className="font-semibold text-base text-slate-900">National Climate Sentinel Map</h2>
            <p className="text-xs text-slate-500">Wet, Intermediate, and Dry zone telemetry</p>
          </div>
          <SriLankaMap className="h-[360px] w-full" />
        </div>

        <div className="lg:col-span-5 space-y-3">
          <h2 className="font-semibold text-base text-slate-900">
            Active Climate Watches ({ALERTS.length})
          </h2>

          {ALERTS.map((al) => (
            <div
              key={al.id}
              className={`p-4 rounded-xl border space-y-2 ${
                al.level === "High"
                  ? "bg-red-50/70 border-red-200 text-red-900"
                  : al.level === "Moderate"
                  ? "bg-amber-50/70 border-amber-200 text-amber-900"
                  : "bg-emerald-50/70 border-emerald-200 text-emerald-900"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-sm">{al.risk}</span>
                <span className="badge bg-white text-slate-700">{al.level}</span>
              </div>
              <div className="text-xs space-y-1">
                <div>
                  Region: <strong>{al.district}</strong>
                </div>
                <div>
                  7-Day Projected Rain: <strong>{al.rainfallForecastMm} mm</strong>
                </div>
                <p className="opacity-90 leading-relaxed pt-1">{al.impact}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
