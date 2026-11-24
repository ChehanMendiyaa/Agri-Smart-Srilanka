"use client";

import React from "react";
import { AlertTriangle, TrendingDown, CloudRain, Bug, Users, Compass } from "lucide-react";

const CHALLENGES = [
  {
    icon: TrendingDown,
    tone: "bg-red-50 text-red-600",
    title: "Overproduction & Gluts",
    description:
      "Uncoordinated planting triggers sudden price collapses at Dambulla and Keppetipola wholesale centres.",
    impact: "Up to 35% produce discarded at market gates",
  },
  {
    icon: AlertTriangle,
    tone: "bg-amber-50 text-amber-600",
    title: "Post-Harvest Wastage",
    description:
      "Gaps in forward buyer matching and demand visibility cause fresh vegetables to spoil in transit.",
    impact: "Rs. 20B+ estimated annual loss",
  },
  {
    icon: Compass,
    tone: "bg-amber-50 text-amber-600",
    title: "Unsuitable Crop Selection",
    description:
      "Planting without matching localized agro-ecological zones, soil pH, or elevation reduces yield potential.",
    impact: "Sub-optimal output per cultivated acre",
  },
  {
    icon: CloudRain,
    tone: "bg-red-50 text-red-600",
    title: "Climate & Monsoon Volatility",
    description:
      "Unannounced flash floods and prolonged dry spells leave smallholders vulnerable during harvest windows.",
    impact: "High weather-related crop losses",
  },
  {
    icon: Bug,
    tone: "bg-red-50 text-red-600",
    title: "Delayed Disease Diagnosis",
    description:
      "Late identification of Rice Blast, Chilli Leaf Curl, or Blight leads to rapid spread and chemical misuse.",
    impact: "Rising input costs & crop damage",
  },
  {
    icon: Users,
    tone: "bg-amber-50 text-amber-600",
    title: "Fragmented Market Access",
    description:
      "Smallholders lack direct visibility to commercial supermarkets and exporters, compressing farmgate margins.",
    impact: "Farmers capture <40% of retail value",
  },
];

export function ProblemSection() {
  return (
    <section id="challenges" className="section bg-slate-50/50 border-b border-slate-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="section-header">
          <h2 className="section-title">Challenges Across the Supply Chain</h2>
          <p className="section-subtitle">
            Structural inefficiencies cost Sri Lankan farmers billions annually. AgriSmart replaces guesswork with localized agricultural data.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {CHALLENGES.map((item, idx) => (
            <div key={idx} className="card flex flex-col justify-between space-y-4">
              <div>
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-4 ${item.tone}`}>
                  <item.icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-semibold text-slate-900 mb-1.5">{item.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{item.description}</p>
              </div>
              <div className="pt-3 border-t border-slate-100 text-xs font-medium text-slate-600">
                {item.impact}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
