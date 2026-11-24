"use client";

import React from "react";
import { CheckCircle2 } from "lucide-react";
import { formatKg } from "@/lib/utils";

const SURPLUS_ALERTS = [
  {
    id: "fw-1",
    crop: "Carrot (New Kuroda)",
    district: "Nuwara Eliya",
    surplusVolumeMT: 5500,
    riskLevel: "Critical Glut Risk",
    recommendedIntervention:
      "Activate cold-storage subsidization in Welimada and initiate bulk purchases for dehydration and cannery plants.",
    status: "Intervention Active",
  },
  {
    id: "fw-2",
    crop: "Tomato (Thilina)",
    district: "Badulla & Matale",
    surplusVolumeMT: 4000,
    riskLevel: "High Waste Risk",
    recommendedIntervention:
      "Facilitate direct logistics corridors to tomato paste processing facilities in Jaffna and Kandy.",
    status: "Routing Dispatched",
  },
  {
    id: "fw-3",
    crop: "Cabbage",
    district: "Nuwara Eliya & Badulla",
    surplusVolumeMT: 3200,
    riskLevel: "Moderate Waste Risk",
    recommendedIntervention:
      "Divert excess produce to Northern and Southern urban retail markets where retail prices exceed Rs. 240/kg.",
    status: "Monitoring",
  },
];

export default function FoodWastePage() {
  return (
    <div className="space-y-6">
      <div className="card border-l-4 border-l-blue-600">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Food Waste & Glut Prevention
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Detecting regional surpluses ahead of harvest to divert perishable produce into agro-processing and deficit markets.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="stat-card">
          <span className="stat-label">Diverted Surplus</span>
          <span className="stat-value text-xl text-emerald-600">12,700 MT</span>
          <span className="text-xs text-slate-500">Rescued from market dumping</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Farmer Income Protected</span>
          <span className="stat-value text-xl">Rs. 1.84B</span>
          <span className="text-xs text-blue-600 font-medium">Forward purchase guarantees</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Processing Corridors</span>
          <span className="stat-value text-xl">8 Facilities</span>
          <span className="text-xs text-slate-500">Canneries & dehydration units</span>
        </div>
      </div>

      <div className="space-y-3">
        <h2 className="font-semibold text-base text-slate-900">
          Active Surplus Interventions
        </h2>

        {SURPLUS_ALERTS.map((item) => (
          <div
            key={item.id}
            className="card flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="badge bg-red-50 text-red-700">{item.riskLevel}</span>
                <span className="text-xs text-slate-500">{item.district}</span>
              </div>

              <h3 className="text-base font-semibold text-slate-900">
                {item.crop} · {formatKg(item.surplusVolumeMT)} Projected Glut
              </h3>

              <p className="text-xs text-slate-600 max-w-2xl leading-relaxed">
                {item.recommendedIntervention}
              </p>
            </div>

            <span className="badge bg-emerald-50 text-emerald-700 shrink-0 self-start md:self-center">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{item.status}</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
