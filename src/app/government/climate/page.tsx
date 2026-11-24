"use client";

import React, { useState } from "react";
import { SRI_LANKA_DISTRICTS } from "@/lib/data/sriLankaDistricts";
import { CloudSun, CloudRain, AlertTriangle, ShieldCheck, MapPin } from "lucide-react";
import { SriLankaMap } from "@/components/maps/SriLankaMap";

export default function GovernmentClimateMonitoringPage() {
  const alerts = [
    {
      id: "ca-1",
      district: "Nuwara Eliya & Badulla",
      risk: "Flood & Slope Saturation Alert",
      level: "High",
      rainfallForecastMm: 145,
      impact: "High risk of erosion on terraced potato and leek plots. Agricultural instructors deployed to advise drainage berm reinforcement.",
    },
    {
      id: "ca-2",
      district: "Hambantota & Monaragala",
      risk: "Dry Spell & Evaporation Warning",
      level: "Moderate",
      rainfallForecastMm: 6,
      impact: "Prolonged dry weather spell. Mahaweli water release rationing schedule initiated for Yala preparation.",
    },
    {
      id: "ca-3",
      district: "Anuradhapura & Polonnaruwa",
      risk: "Favourable Inter-Monsoon",
      level: "Low",
      rainfallForecastMm: 35,
      impact: "Ideal paddy tillering conditions. Water levels in Parakrama Samudra and Thisawewa tanks at 88% capacity.",
    },
  ];

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-blue-950 via-slate-900 to-slate-950 text-white rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-900/80 border border-blue-700 text-xs font-bold text-blue-200 mb-2">
            <CloudSun className="w-3.5 h-3.5" />
            <span>Department of Meteorology Sri Lanka Inter-Agency Feed</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            National Climate & Flood Risk Surveillance
          </h1>
          <p className="text-slate-300 text-xs sm:text-sm mt-1 max-w-xl">
            Monitoring monsoonal troughs, river basin flood inundations, and agro-ecological moisture stress across all 25 districts.
          </p>
        </div>
      </div>

      {/* Grid: Map & Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-extrabold text-base text-slate-900 mb-1">
              National Rainfall & Climate Risk Sentinel
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Real-time precipitation mapping across Wet, Intermediate and Dry zones
            </p>
            <SriLankaMap className="h-[360px] w-full rounded-2xl" />
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <h3 className="font-extrabold text-base text-slate-900">
            Active Agrarian Climate Watches ({alerts.length})
          </h3>

          {alerts.map((al) => (
            <div
              key={al.id}
              className={`p-5 rounded-3xl border space-y-2.5 ${
                al.level === "High"
                  ? "bg-red-50/80 border-red-200 text-red-950"
                  : al.level === "Moderate"
                  ? "bg-amber-50/80 border-amber-200 text-amber-950"
                  : "bg-emerald-50/80 border-emerald-200 text-emerald-950"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-sm">{al.risk}</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-white/80 shadow-2xs">
                  {al.level} Severity
                </span>
              </div>

              <div className="text-xs space-y-1">
                <div>Regions: <strong>{al.district}</strong></div>
                <div>7-Day Projected Rain: <strong>{al.rainfallForecastMm} mm</strong></div>
                <p className="text-[11px] opacity-90 leading-relaxed pt-1">
                  <strong>Impact:</strong> {al.impact}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
