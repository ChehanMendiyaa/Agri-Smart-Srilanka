"use client";

import React from "react";
import { BellRing } from "lucide-react";
import { SriLankaMap } from "@/components/maps/SriLankaMap";

const OUTBREAKS = [
  {
    id: "ds-1",
    pathogen: "Rice Blast (Pyricularia oryzae)",
    crop: "Paddy (Bg 352)",
    district: "Polonnaruwa & Anuradhapura",
    casesReported: 64,
    severity: "Demo only",
    status: "Fictional demonstration record",
    action: "No field action has been issued; this entry is fictional sample data.",
  },
  {
    id: "ds-2",
    pathogen: "Late Blight (Phytophthora infestans)",
    crop: "Potato (Granola)",
    district: "Nuwara Eliya (WU1)",
    casesReported: 42,
    severity: "Demo only",
    status: "Fictional demonstration record",
    action: "No field action has been issued; this entry is fictional sample data.",
  },
  {
    id: "ds-3",
    pathogen: "Chilli Leaf Curl Complex",
    crop: "Green Chilli",
    district: "Hambantota & Anuradhapura",
    casesReported: 22,
    severity: "Demo only",
    status: "Fictional demonstration record",
    action: "No field action has been issued; this entry is fictional sample data.",
  },
];

export default function DiseaseSurveillancePage() {
  return (
    <div className="space-y-6">
      <div className="card border-l-4 border-l-red-600 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Disease Surveillance
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Demonstration layout only. No live reports, field confirmations or outbreak surveillance feed is connected.
          </p>
        </div>

        <button
          type="button"
          onClick={() => alert("Demo only: no biosecurity alert was sent.")}
          className="btn bg-red-600 hover:bg-red-700 text-white px-4 py-2.5 text-xs sm:text-sm shrink-0"
        >
          <BellRing className="w-4 h-4" />
          <span>Preview Alert</span>
        </button>
      </div>

      <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
        <strong>FICTIONAL DEMONSTRATION REPORTS.</strong> These records are not confirmed cases or outbreaks. No quarantine, pesticide, containment or government action has been issued from this application.
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 card space-y-3">
          <div>
            <h2 className="font-semibold text-base text-slate-900">Outbreak Cluster Map</h2>
            <p className="text-xs text-slate-500">Geospatial dispersion of reported plant diseases</p>
          </div>
          <SriLankaMap className="h-[360px] w-full" />
        </div>

        <div className="lg:col-span-5 space-y-3">
          <h2 className="font-semibold text-base text-slate-900">
            Active Outbreak Clusters ({OUTBREAKS.length})
          </h2>

          {OUTBREAKS.map((ob) => (
            <div key={ob.id} className="card space-y-3">
              <div className="flex items-start justify-between gap-2">
                <span className="font-semibold text-sm text-slate-900">{ob.pathogen}</span>
                <span
                  className={`badge shrink-0 ${
                    ob.severity === "Critical"
                      ? "bg-red-50 text-red-700"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {ob.severity}
                </span>
              </div>

              <div className="text-xs text-slate-600 space-y-1">
                <div>
                  Crop: <strong className="text-slate-900">{ob.crop}</strong>
                </div>
                <div>
                  Region: <strong className="text-slate-900">{ob.district}</strong> ({ob.casesReported} cases)
                </div>
                <p className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/70 text-slate-700 mt-1">
                  <strong>Action:</strong> {ob.action}
                </p>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-emerald-700 font-medium">{ob.status}</span>
                <button
                  type="button"
                  onClick={() => alert(`Reviewing log for ${ob.pathogen}`)}
                  className="font-medium text-blue-600 hover:underline"
                >
                  Incident Log
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
