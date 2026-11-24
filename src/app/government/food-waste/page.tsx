"use client";

import React from "react";
import { Trash2, AlertTriangle, ShieldCheck, ArrowRight, Truck, CheckCircle2 } from "lucide-react";
import { formatKg } from "@/lib/utils";

export default function FoodWastePage() {
  const surplusAlerts = [
    {
      id: "fw-1",
      crop: "Carrot (New Kuroda)",
      district: "Nuwara Eliya",
      surplusVolumeMT: 5500,
      riskLevel: "Critical Glut Risk",
      recommendedIntervention:
        "Activate cold-storage subsidization in Welimada and initiate wholesale bulk purchase for fruit/vegetable dehydration and cannery plants.",
      status: "Intervention Active",
    },
    {
      id: "fw-2",
      crop: "Tomato (Thilina)",
      district: "Badulla & Matale",
      surplusVolumeMT: 4000,
      riskLevel: "High Waste Risk",
      recommendedIntervention:
        "Facilitate direct logistics corridors to tomato paste processing facilities in Jaffna and Kandy with subsidized freight rates.",
      status: "Routing Dispatched",
    },
    {
      id: "fw-3",
      crop: "Cabbage",
      district: "Nuwara Eliya & Badulla",
      surplusVolumeMT: 3200,
      riskLevel: "Moderate Waste Risk",
      recommendedIntervention:
        "Divert excess produce to Northern and Southern dry-zone urban retail markets where cabbage retail prices currently exceed Rs. 240/kg.",
      status: "Monitoring",
    },
  ];

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-red-950 via-slate-900 to-slate-950 text-white rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-900/80 border border-red-700 text-xs font-bold text-red-200 mb-2">
            <Trash2 className="w-3.5 h-3.5" />
            <span>SDG 12.3: National Food Loss & Waste Reduction Initiative</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Food Waste & Surplus Intervention Desk
          </h1>
          <p className="text-slate-300 text-xs sm:text-sm mt-1 max-w-xl">
            Detecting agricultural gluts 3 weeks before farmgate harvest to divert perishable vegetables into agro-processing and deficit districts.
          </p>
        </div>
      </div>

      {/* 3 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
            Diverted Surplus Volume
          </span>
          <div className="text-2xl font-black text-emerald-800 mt-1">12,700 MT</div>
          <span className="text-xs text-emerald-700 font-semibold">Rescued from Wholesale Dumping</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
            Farmer Income Protected
          </span>
          <div className="text-2xl font-black text-slate-900 mt-1">Rs. 1.84 Billion</div>
          <span className="text-xs text-blue-700 font-semibold">Through Forward Purchase Guarantees</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
            Active Processing Corridors
          </span>
          <div className="text-2xl font-black text-slate-900 mt-1">8 Facilities</div>
          <span className="text-xs text-slate-500">Canneries & Dehydration Units</span>
        </div>
      </div>

      {/* Active Interventions List */}
      <div className="space-y-4">
        <h3 className="font-extrabold text-base text-slate-900">
          Active Surplus Interventions & Processing Directives
        </h3>

        {surplusAlerts.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6"
          >
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-red-100 text-red-800 font-bold text-[10px]">
                  {item.riskLevel}
                </span>
                <span className="text-xs text-slate-500 font-semibold">
                  {item.district} Cluster
                </span>
              </div>

              <h4 className="text-lg font-black text-slate-900">
                {item.crop} • {formatKg(item.surplusVolumeMT)} Projected Glut
              </h4>

              <p className="text-xs text-slate-600 max-w-xl leading-relaxed">
                <strong>Directive:</strong> {item.recommendedIntervention}
              </p>
            </div>

            <div className="shrink-0 flex items-center gap-3">
              <span className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 font-bold text-xs border border-emerald-200 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>{item.status}</span>
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
