"use client";

import React from "react";
import { SriLankaMap } from "@/components/maps/SriLankaMap";

const ALERTS = [
  {
    id: "ca-1",
    district: "Nuwara Eliya & Badulla",
    risk: "Sample heavy-rain label",
    level: "Demo",
    rainfallForecastMm: 145,
    impact:
      "Synthetic sample only. No flood, erosion or slope-risk assessment has been performed.",
  },
  {
    id: "ca-2",
    district: "Hambantota & Monaragala",
    risk: "Sample low-rainfall label",
    level: "Demo",
    rainfallForecastMm: 6,
    impact: "Synthetic sample only. No drought forecast or irrigation allocation is connected.",
  },
  {
    id: "ca-3",
    district: "Anuradhapura & Polonnaruwa",
    risk: "Sample weather outlook label",
    level: "Demo",
    rainfallForecastMm: 35,
    impact: "Synthetic sample only. Tank status and crop suitability are not assessed.",
  },
];

export default function GovernmentClimateMonitoringPage() {
  return (
    <div className="space-y-6">
      <div className="card border-l-4 border-l-blue-600">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Climate Monitoring Preview
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Demonstration layout. No official forecasts, flood risks, water allocations or alerts are connected.
        </p>
      </div>

      <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
        <strong>DEMO VALUES — NOT OFFICIAL WARNINGS.</strong> Rainfall figures and regional labels below are synthetic examples. Flood and drought risk are not calculated. Follow official government warnings and instructions.
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 card space-y-3">
          <div>
            <h2 className="font-semibold text-base text-slate-900">Sri Lanka district map</h2>
            <p className="text-xs text-slate-500">Administrative reference only · no live weather overlays</p>
          </div>
          <SriLankaMap className="h-[360px] w-full" />
        </div>

        <div className="lg:col-span-5 space-y-3">
          <h2 className="font-semibold text-base text-slate-900">
            Sample rows ({ALERTS.length})
          </h2>

          {ALERTS.map((al) => (
            <div
              key={al.id}
              className={`p-4 rounded-xl border space-y-2 ${
                al.level === "Demo"
                  ? "bg-slate-50 border-slate-200 text-slate-700"
                  : al.level === "High"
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
                  Demo rainfall value: <strong>{al.rainfallForecastMm} mm</strong>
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
