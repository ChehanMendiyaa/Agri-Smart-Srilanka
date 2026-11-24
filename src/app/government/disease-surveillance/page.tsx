"use client";

import React from "react";
import { Bug, AlertTriangle, ShieldCheck, MapPin, Radio, BellRing } from "lucide-react";
import { SriLankaMap } from "@/components/maps/SriLankaMap";

export default function DiseaseSurveillancePage() {
  const outbreaks = [
    {
      id: "ds-1",
      pathogen: "Rice Blast (Pyricularia oryzae)",
      crop: "Paddy (Bg 352)",
      district: "Polonnaruwa & Anuradhapura",
      casesReported: 64,
      severity: "High",
      status: "Containment Active",
      action: "Foliar fungicide Tricyclazole dispatched to Agrarian Services Centres. Drain fields temporarily.",
    },
    {
      id: "ds-2",
      pathogen: "Late Blight (Phytophthora infestans)",
      crop: "Potato (Granola)",
      district: "Nuwara Eliya (WU1)",
      casesReported: 42,
      severity: "Critical",
      status: "Quarantine Advisory",
      action: "Emergency prophylactic spraying ordered across Sita Eliya and Kandapola terraces.",
    },
    {
      id: "ds-3",
      pathogen: "Chilli Leaf Curl Complex",
      crop: "Green Chilli",
      district: "Hambantota & Anuradhapura",
      casesReported: 22,
      severity: "Moderate",
      status: "Monitoring",
      action: "Yellow sticky insect traps distributed to suppress vector whiteflies.",
    },
  ];

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-red-950 via-slate-900 to-slate-950 text-white rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-900/80 border border-red-700 text-xs font-bold text-red-200 mb-2">
            <Bug className="w-3.5 h-3.5" />
            <span>National Plant Biosecurity & Surveillance Network</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Disease Surveillance & Outbreak Radar
          </h1>
          <p className="text-slate-300 text-xs sm:text-sm mt-1 max-w-xl">
            Real-time telemetry gathered from farmer AI visual scans and Agrarian Service Centre field instructors.
          </p>
        </div>

        <button
          onClick={() => alert("Broadcasting National Agrarian Bio-Security Advisory SMS...")}
          className="px-5 py-3 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center gap-2 shadow-md transition-all shrink-0"
        >
          <BellRing className="w-4 h-4" />
          <span>Broadcast Regional Alert</span>
        </button>
      </div>

      {/* Grid: Map and Outbreak Clusters */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-extrabold text-base text-slate-900 mb-1">
              National Epidemiological Cluster Map
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Geospatial dispersion of active fungal and viral crop pathogen reports
            </p>
            <SriLankaMap className="h-[360px] w-full rounded-2xl" />
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <h3 className="font-extrabold text-base text-slate-900">
            Active Outbreak Clusters ({outbreaks.length})
          </h3>

          {outbreaks.map((ob) => (
            <div
              key={ob.id}
              className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-sm text-slate-900">{ob.pathogen}</span>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    ob.severity === "Critical"
                      ? "bg-red-100 text-red-800"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {ob.severity} Risk
                </span>
              </div>

              <div className="text-xs text-slate-600 space-y-1">
                <div>Crop: <strong>{ob.crop}</strong></div>
                <div>Clusters: <strong>{ob.district}</strong> ({ob.casesReported} confirmed cases)</div>
                <div className="pt-1 text-[11px] text-slate-700 bg-slate-50 p-2 rounded-xl border border-slate-100">
                  <strong>Control Action:</strong> {ob.action}
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between text-[11px] text-slate-400 border-t border-slate-100">
                <span>Status: <strong className="text-emerald-700">{ob.status}</strong></span>
                <button
                  onClick={() => alert(`Reviewing incident log for ${ob.pathogen}`)}
                  className="font-bold text-blue-700 hover:text-blue-800"
                >
                  View Incident Log →
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
