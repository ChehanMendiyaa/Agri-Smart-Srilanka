"use client";

import React, { useState } from "react";
import { FileText, Download, Calendar, CheckCircle2, Send, Plus } from "lucide-react";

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
      status: "Broadcasted via SMS/WhatsApp",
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
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-blue-950 text-white rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-900/80 border border-blue-700 text-xs font-bold text-blue-200 mb-2">
            <FileText className="w-3.5 h-3.5" />
            <span>Official Agrarian Bulletins & National Briefings</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Reports & National Announcements
          </h1>
          <p className="text-slate-300 text-xs sm:text-sm mt-1 max-w-xl">
            Publish ministerial directives, broadcast SMS advisories to all registered farmers, and export executive intelligence dossiers.
          </p>
        </div>
      </div>

      {/* Broadcast Announcement Form */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
        <h3 className="font-extrabold text-base text-slate-900">
          Issue National Agrarian Announcement / Directive
        </h3>

        <form onSubmit={handlePublish} className="space-y-3 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Announcement Title / Directive
            </label>
            <input
              type="text"
              placeholder="e.g. Mandatory Seed Curing Procedures for Dambulla Big Onion Growers"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Target Districts / Agro-Zones
            </label>
            <input
              type="text"
              placeholder="e.g. Matale, Anuradhapura & Hambantota"
              value={newTarget}
              onChange={(e) => setNewTarget(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Broadcast National Announcement</span>
            </button>
          </div>
        </form>
      </div>

      {/* Announcements List */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
        <h3 className="font-extrabold text-base text-slate-900">
          Active Directives & Bulletins
        </h3>

        <div className="space-y-3">
          {announcements.map((item) => (
            <div
              key={item.id}
              className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
            >
              <div>
                <h4 className="font-bold text-slate-900 text-sm">{item.title}</h4>
                <p className="text-slate-500 text-[11px] mt-0.5">
                  Target: <strong>{item.target}</strong> • Date: {item.date}
                </p>
              </div>

              <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px] shrink-0">
                {item.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
