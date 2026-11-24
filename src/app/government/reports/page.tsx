"use client";

import React, { useState } from "react";
import { Send } from "lucide-react";

export default function GovernmentReportsPage() {
  const [announcements, setAnnouncements] = useState([
    {
      id: "ann-1",
      title: "Maha 2026/27 Fertilizer Subsidy & Credit Scheme Disbursement",
      target: "All 25 Districts (Paddy & Highland Farmers)",
      date: "Nov 2026",
      status: "Published",
    },
    {
      id: "ann-2",
      title: "Crop Diversification Directives for Nuwara Eliya & Welimada",
      target: "WU1, WU2 and IU2 Agro-Ecological Zones",
      date: "Nov 2026",
      status: "Published",
    },
    {
      id: "ann-3",
      title: "Quarantine Advisory: Late Blight Spore Suppression Protocols",
      target: "Central Highlands Potato Farmers",
      date: "Nov 2026",
      status: "Broadcasted via SMS",
    },
  ]);

  const [newTitle, setNewTitle] = useState("");
  const [newTarget, setNewTarget] = useState("");

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle) return;
    setAnnouncements([
      {
        id: `ann-${Date.now()}`,
        title: newTitle,
        target: newTarget || "All Registered Farmers",
        date: "Today",
        status: "Published",
      },
      ...announcements,
    ]);
    setNewTitle("");
    setNewTarget("");
  };

  return (
    <div className="space-y-6">
      <div className="card border-l-4 border-l-blue-600">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Reports & National Announcements
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Issue ministerial directives and broadcast advisories to registered farmers.
        </p>
      </div>

      <div className="card space-y-4">
        <h2 className="font-semibold text-base text-slate-900">Issue New Directive</h2>

        <form onSubmit={handlePublish} className="space-y-3">
          <div>
            <label className="label">Directive Title</label>
            <input
              type="text"
              placeholder="e.g. Seed Curing Procedures for Dambulla Big Onion Growers"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="input"
            />
          </div>

          <div>
            <label className="label">Target Districts / Agro-Zones</label>
            <input
              type="text"
              placeholder="e.g. Matale, Anuradhapura & Hambantota"
              value={newTarget}
              onChange={(e) => setNewTarget(e.target.value)}
              className="input"
            />
          </div>

          <div className="pt-1 flex justify-end">
            <button
              type="submit"
              className="btn bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 text-xs sm:text-sm"
            >
              <Send className="w-4 h-4" />
              <span>Publish Directive</span>
            </button>
          </div>
        </form>
      </div>

      <div className="card space-y-4">
        <h2 className="font-semibold text-base text-slate-900">Active Directives</h2>

        <div className="space-y-3">
          {announcements.map((item) => (
            <div
              key={item.id}
              className="p-4 rounded-lg bg-slate-50 border border-slate-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <h3 className="font-medium text-sm text-slate-900">{item.title}</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Target: <strong className="text-slate-700">{item.target}</strong> · {item.date}
                </p>
              </div>

              <span className="badge bg-emerald-50 text-emerald-700 shrink-0 self-start sm:self-center">
                {item.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
