"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, MapPin, CheckCircle2 } from "lucide-react";

export function Hero() {
  return (
    <section className="section border-b border-slate-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column */}
          <div className="lg:col-span-7 space-y-6">
            <div className="badge bg-emerald-50 text-emerald-700">
              <span>National Agrarian Intelligence · Sri Lanka</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 tracking-tight leading-tight">
              Smarter Farming for Sri Lanka
            </h1>

            <p className="text-base text-slate-500 max-w-xl leading-relaxed">
              Connecting farmers, government officers, and commercial buyers with agro-ecological crop suitability, AI disease diagnostics, and national demand forecasting.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <Link href="/login" className="btn-primary px-6 py-3">
                <span>Get Started</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="#crop-intelligence" className="btn-secondary px-6 py-3">
                Explore Modules
              </Link>
            </div>

            {/* 3 Metrics */}
            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-slate-100">
              <div>
                <div className="text-lg sm:text-xl font-semibold text-slate-900">25 Districts</div>
                <div className="text-xs text-slate-500 mt-0.5">Agro-zone coverage</div>
              </div>
              <div>
                <div className="text-lg sm:text-xl font-semibold text-slate-900">AI Powered</div>
                <div className="text-xs text-slate-500 mt-0.5">DOA verified models</div>
              </div>
              <div>
                <div className="text-lg sm:text-xl font-semibold text-slate-900">Trilingual</div>
                <div className="text-xs text-slate-500 mt-0.5">EN · සිංහල · தமிழ்</div>
              </div>
            </div>
          </div>

          {/* Right Column: Clean Static Preview Card */}
          <div className="hidden lg:block lg:col-span-5">
            <div className="card p-6 space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                  <MapPin className="w-4 h-4 text-emerald-600" />
                  <span>Nuwara Eliya · WU1 Agro-Zone</span>
                </div>
                <span className="badge bg-emerald-50 text-emerald-700">96% Match</span>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Top Recommended Crop</span>
                  <span className="font-semibold text-slate-900">Potato (Granola)</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Season</span>
                  <span className="font-medium text-slate-900">Maha 2026/27</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Expected Farmgate</span>
                  <span className="font-medium text-slate-900">Rs. 280 / kg</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">National Demand</span>
                  <span className="font-medium text-emerald-700">+15% Shortage</span>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 space-y-2">
                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Red Yellow Podzolic soil & pH 6.1 matched</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-600">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>OpenStreetMap GIS & Open-Meteo synced</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
