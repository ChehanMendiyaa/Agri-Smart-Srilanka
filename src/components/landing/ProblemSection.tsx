"use client";

import React from "react";
import { AlertTriangle, TrendingDown, CloudRain, Bug, Users, Compass } from "lucide-react";
import { useLanguage } from "@/components/shared/LanguageContext";

const CHALLENGE_STYLE = [
  { icon: TrendingDown, tone: "bg-red-50 text-red-600" },
  { icon: AlertTriangle, tone: "bg-amber-50 text-amber-600" },
  { icon: Compass, tone: "bg-amber-50 text-amber-600" },
  { icon: CloudRain, tone: "bg-red-50 text-red-600" },
  { icon: Bug, tone: "bg-red-50 text-red-600" },
  { icon: Users, tone: "bg-amber-50 text-amber-600" },
];

export function ProblemSection() {
  const { t } = useLanguage();
  return (
    <section id="challenges" className="section bg-slate-50/50 border-b border-slate-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="section-header">
          <h2 className="section-title">{t.landing.challengesTitle}</h2>
          <p className="section-subtitle">
            {t.landing.challengesDescription}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {t.landing.challenges.map((item, idx) => {
            const style = CHALLENGE_STYLE[idx];
            const Icon = style.icon;
            return (
            <div key={idx} className="card flex flex-col justify-between space-y-4">
              <div>
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-4 ${style.tone}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-semibold text-slate-900 mb-1.5">{item.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{item.description}</p>
              </div>
              <div className="pt-3 border-t border-slate-100 text-xs font-medium text-slate-600">
                {item.impact}
              </div>
            </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
