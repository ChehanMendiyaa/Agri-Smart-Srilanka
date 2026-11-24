"use client";

import React, { useState } from "react";
import Link from "next/link";
import { DEMO_FARMS } from "@/lib/data/demoFarms";
import { DEMO_MARKET_PRICES } from "@/lib/data/demoMarketPrices";
import { evaluateCropsForFarm } from "@/lib/intelligence/cropSuitabilityEngine";
import { SriLankaMap } from "@/components/maps/SriLankaMap";
import {
  Sprout,
  Calendar,
  CloudSun,
  AlertTriangle,
  TrendingUp,
  Package,
  MapPin,
  ArrowRight,
  ShieldAlert,
  CheckCircle2,
  Droplets,
  ChevronRight,
} from "lucide-react";
import { formatCurrencyLKR, formatKg } from "@/lib/utils";

export default function FarmerDashboardPage() {
  const farmerFarm = DEMO_FARMS[0]; // Nuwara Eliya farm
  const recommendations = evaluateCropsForFarm({
    districtId: farmerFarm.districtId,
    currentSeason: "Maha",
    landSizeAcres: farmerFarm.landSizeAcres,
    waterSource: farmerFarm.waterSource,
    landType: farmerFarm.landType,
  });

  const totalHarvestVolume = farmerFarm.activeCrops.reduce(
    (acc, curr) => acc + curr.expectedYieldKg,
    0
  );

  return (
    <div className="space-y-8">
      {/* Top Banner / Welcome */}
      <div className="bg-gradient-to-r from-emerald-900 to-emerald-800 text-white rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-800/80 border border-emerald-700 text-xs font-bold text-lime-300 mb-2">
            <span>Maha 2026/27 Cultivation Cycle Active</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Ayubowan, {farmerFarm.farmerName}
          </h1>
          <p className="text-emerald-100 text-xs sm:text-sm mt-1 max-w-xl">
            Farm: <strong>{farmerFarm.name}</strong> • {farmerFarm.districtName} ({farmerFarm.agroZone}) • Elevation: {farmerFarm.elevationMeters}m
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/farmer/crop-recommendations"
            className="px-4 py-2.5 rounded-xl bg-lime-400 hover:bg-lime-500 text-emerald-950 font-bold text-xs shadow-md transition-all flex items-center gap-1.5"
          >
            <Sprout className="w-4 h-4" />
            <span>Get Crop Recommendations</span>
          </Link>
          <Link
            href="/farmer/harvest"
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-xs transition-all flex items-center gap-1.5"
          >
            <Package className="w-4 h-4" />
            <span>Register Harvest</span>
          </Link>
        </div>
      </div>

      {/* 6 Key Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        {/* Card 1: Registered Farms */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[11px] font-semibold text-slate-500 uppercase block">Registered Land</span>
          <div className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
            {farmerFarm.landSizeAcres} <span className="text-xs font-normal text-slate-500">Acres</span>
          </div>
          <p className="text-[10px] text-emerald-700 font-semibold mt-1">100% GIS Verified</p>
        </div>

        {/* Card 2: Active Cultivations */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[11px] font-semibold text-slate-500 uppercase block">Active Crops</span>
          <div className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
            {farmerFarm.activeCrops.length} <span className="text-xs font-normal text-slate-500">Plots</span>
          </div>
          <p className="text-[10px] text-slate-500 mt-1">Carrot, Potato, Beans</p>
        </div>

        {/* Card 3: Expected Harvest */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[11px] font-semibold text-slate-500 uppercase block">Expected Harvest</span>
          <div className="text-xl sm:text-2xl font-black text-emerald-800 mt-1">
            {formatKg(totalHarvestVolume)}
          </div>
          <p className="text-[10px] text-emerald-700 font-semibold mt-1">Dec 2026 - Jan 2027</p>
        </div>

        {/* Card 4: Market Opportunities */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[11px] font-semibold text-slate-500 uppercase block">Direct Buyers</span>
          <div className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
            3 <span className="text-xs font-normal text-slate-500">Active</span>
          </div>
          <p className="text-[10px] text-blue-700 font-semibold mt-1">Cargills, Keells, Export</p>
        </div>

        {/* Card 5: Weather Alerts */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[11px] font-semibold text-slate-500 uppercase block">Weather Risk</span>
          <div className="text-xl sm:text-2xl font-black text-amber-700 mt-1">Moderate</div>
          <p className="text-[10px] text-amber-800 font-semibold mt-1">Afternoon Showers</p>
        </div>

        {/* Card 6: Disease Alerts */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-[11px] font-semibold text-slate-500 uppercase block">Pathology Alert</span>
          <div className="text-xl sm:text-2xl font-black text-red-700 mt-1">Late Blight</div>
          <p className="text-[10px] text-red-700 font-semibold mt-1">WU1 High Humidity</p>
        </div>
      </div>

      {/* Grid: Map & Recommended Crops */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Interactive Farm GIS Map */}
        <div className="lg:col-span-7 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-700" />
                <h3 className="font-extrabold text-base text-slate-900">Farm GIS & Regional Plots</h3>
              </div>
              <p className="text-xs text-slate-500">
                Plot location registered in Nuwara Eliya (WU1 Zone) with adjacent agrarian hubs
              </p>
            </div>
            <Link
              href="/farmer/my-farm"
              className="text-xs font-bold text-emerald-800 hover:text-emerald-900 flex items-center gap-1"
            >
              <span>Manage Farm</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <SriLankaMap
            selectedDistrictId={farmerFarm.districtId}
            highlightedFarmId={farmerFarm.id}
            className="h-[360px] w-full rounded-2xl"
          />

          <div className="mt-4 p-3 bg-slate-50 rounded-xl border border-slate-200/80 flex items-center justify-between text-xs text-slate-600">
            <span>Soil: <strong>{farmerFarm.soilType} (pH {farmerFarm.soilPh})</strong></span>
            <span>Irrigation: <strong>{farmerFarm.waterSource}</strong></span>
            <span>Status: <strong className="text-emerald-700">Healthy</strong></span>
          </div>
        </div>

        {/* Right: AI Crop Recommendations for this farm */}
        <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="flex items-center gap-2">
                  <Sprout className="w-4 h-4 text-emerald-700" />
                  <h3 className="font-extrabold text-base text-slate-900">Recommended Crops</h3>
                </div>
                <p className="text-xs text-slate-500">
                  Calculated specifically for your altitude (1890m) & Maha season
                </p>
              </div>
              <Link
                href="/farmer/crop-recommendations"
                className="text-xs font-bold text-emerald-800 flex items-center gap-1"
              >
                <span>View All</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-3">
              {recommendations.slice(0, 4).map((rec) => (
                <div
                  key={rec.crop.id}
                  className="p-3.5 rounded-2xl bg-slate-50 hover:bg-emerald-50/50 border border-slate-200 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-slate-900">{rec.crop.name}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        rec.suitabilityScore >= 80
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-teal-100 text-teal-800"
                      }`}
                    >
                      Score: {rec.suitabilityScore}%
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1.5">
                    <span>Farmgate: <strong>Rs. {rec.expectedMarketPriceLKR}/kg</strong></span>
                    <span>Duration: <strong>{rec.cultivationDurationDays}</strong></span>
                  </div>

                  {rec.oversupplyRisk && (
                    <div className="mt-1.5 text-[10px] text-red-600 font-semibold flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" />
                      <span>National Glut Warning: Alternative crops recommended</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100">
            <Link
              href="/farmer/crop-recommendations"
              className="w-full py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm"
            >
              <span>Explore Multi-Factor Analysis</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Grid: Active Cultivations & Market Prices */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Active Cultivations Progress */}
        <div className="lg:col-span-6 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-emerald-700" />
                <span>Cultivation Calendar & Growth Stages</span>
              </h3>
              <p className="text-xs text-slate-500">Maha 2026/27 active crops on your farm</p>
            </div>
            <Link
              href="/farmer/cultivations"
              className="text-xs font-bold text-emerald-800 hover:text-emerald-900 flex items-center gap-1"
            >
              <span>View Plans</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-4">
            {farmerFarm.activeCrops.map((crop, i) => (
              <div key={i} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-bold text-xs text-slate-900">{crop.cropName}</span>
                    <span className="text-xs text-slate-500 ml-2">({crop.acres} Acres)</span>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                    {crop.status}
                  </span>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-emerald-600 h-full rounded-full"
                    style={{
                      width:
                        crop.status === "Harvesting"
                          ? "95%"
                          : crop.status === "Maturity"
                          ? "75%"
                          : crop.status === "Flowering"
                          ? "50%"
                          : "25%",
                    }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span>Planted: {crop.plantedDate}</span>
                  <span>Expected Harvest: <strong>{crop.expectedHarvestDate}</strong></span>
                  <span className="text-emerald-800 font-bold">{formatKg(crop.expectedYieldKg)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Live Market Prices (Dambulla & Pettah) */}
        <div className="lg:col-span-6 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-700" />
                <span>Live Wholesale Prices (Economic Centres)</span>
              </h3>
              <p className="text-xs text-slate-500">HARTI Certified Daily Price Bulletin</p>
            </div>
            <Link
              href="/farmer/market-prices"
              className="text-xs font-bold text-emerald-800 hover:text-emerald-900 flex items-center gap-1"
            >
              <span>Full Bulletin</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {DEMO_MARKET_PRICES.slice(0, 5).map((price) => (
              <div key={price.id} className="py-3 flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-slate-900">{price.cropName}</div>
                  <span className="text-[10px] text-slate-400">{price.marketName}</span>
                </div>

                <div className="flex items-center gap-4 text-right">
                  <div>
                    <span className="font-black text-slate-900 text-sm">
                      Rs. {price.wholesalePriceLKR}
                    </span>
                    <span className="text-[10px] text-slate-400 block">/ kg wholesale</span>
                  </div>
                  <div
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      price.trend === "Up"
                        ? "bg-emerald-100 text-emerald-800"
                        : price.trend === "Down"
                        ? "bg-red-100 text-red-800"
                        : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {price.priceChangeDailyPct > 0 ? `+${price.priceChangeDailyPct}%` : `${price.priceChangeDailyPct}%`}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
