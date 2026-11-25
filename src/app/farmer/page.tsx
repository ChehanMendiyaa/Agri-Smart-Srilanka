"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { DEMO_FARMS } from "@/lib/data/demoFarms";
import { DEMO_MARKET_PRICES } from "@/lib/data/demoMarketPrices";
import { evaluateCropsForFarm } from "@/lib/intelligence/cropSuitabilityEngine";
import { SriLankaMap } from "@/components/maps/SriLankaMap";
import {
  Sprout,
  Calendar,
  AlertTriangle,
  TrendingUp,
  Package,
  MapPin,
  ArrowRight,
  ChevronRight,
} from "lucide-react";
import { formatKg } from "@/lib/utils";

export default function FarmerDashboardPage() {
  const farmerFarm = DEMO_FARMS[0];

  const recommendations = useMemo(
    () =>
      evaluateCropsForFarm({
        districtId: farmerFarm.districtId,
        currentSeason: "Maha",
        landSizeAcres: farmerFarm.landSizeAcres,
        waterSource: farmerFarm.waterSource,
        landType: farmerFarm.landType,
      }),
    [farmerFarm]
  );

  const totalHarvestVolume = farmerFarm.activeCrops.reduce(
    (acc, curr) => acc + curr.expectedYieldKg,
    0
  );

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="card border-l-4 border-l-emerald-600 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="badge bg-emerald-50 text-emerald-700">Maha 2026/27 Active</span>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Ayubowan, {farmerFarm.farmerName}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            {farmerFarm.name} · {farmerFarm.districtName} ({farmerFarm.agroZone}) · {farmerFarm.elevationMeters}m
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link href="/farmer/crop-recommendations" className="btn-primary text-xs sm:text-sm">
            <Sprout className="w-4 h-4" />
            <span>Crop Recommendations</span>
          </Link>
          <Link href="/farmer/harvest" className="btn-secondary text-xs sm:text-sm">
            <Package className="w-4 h-4" />
            <span>Register Harvest</span>
          </Link>
        </div>
      </div>

      <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
        <strong>DEMO WORKSPACE.</strong> Farmer profile, planned harvest, buyer, market and weather values on this page are sample records; they are not synced to a database or live services.
      </div>

      {/* 6 Key Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="stat-card">
          <span className="stat-label">Registered Land</span>
          <span className="stat-value text-xl">{farmerFarm.landSizeAcres} ac</span>
          <span className="text-xs text-amber-700 font-medium">Sample farm record</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Active Plots</span>
          <span className="stat-value text-xl">{farmerFarm.activeCrops.length}</span>
          <span className="text-xs text-slate-500">Carrot, Potato, Beans</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Expected Harvest</span>
          <span className="stat-value text-xl text-emerald-600">{formatKg(totalHarvestVolume)}</span>
          <span className="text-xs text-slate-500">Dec 2026 – Jan 2027</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Direct Buyers</span>
          <span className="stat-value text-xl">3</span>
          <span className="text-xs text-blue-600 font-medium">Cargills, Keells</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Weather Risk</span>
          <span className="stat-value text-xl text-amber-600">Moderate</span>
          <span className="text-xs text-slate-500">Afternoon Showers</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Pathology Alert</span>
          <span className="stat-value text-xl text-red-600">Late Blight</span>
          <span className="text-xs text-slate-500">High Humidity</span>
        </div>
      </div>

      {/* Map & Recommended Crops */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 card space-y-4 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-base text-slate-900 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-600" />
                <span>Farm Location & Regional Plots</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {farmerFarm.districtName} ({farmerFarm.agroZone})
              </p>
            </div>
            <Link
              href="/farmer/my-farm"
              className="text-xs font-medium text-emerald-600 hover:text-emerald-700 inline-flex items-center gap-1"
            >
              <span>Manage</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <SriLankaMap
            selectedDistrictId={farmerFarm.districtId}
            highlightedFarmId={farmerFarm.id}
            className="h-[340px] w-full"
          />

          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span>Soil: <strong className="text-slate-900">{farmerFarm.soilType} (pH {farmerFarm.soilPh})</strong></span>
            <span>Water: <strong className="text-slate-900">{farmerFarm.waterSource}</strong></span>
            <span>Status: <strong className="text-emerald-600">Healthy</strong></span>
          </div>
        </div>

        <div className="lg:col-span-5 card flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-semibold text-base text-slate-900 flex items-center gap-2">
                  <Sprout className="w-4 h-4 text-emerald-600" />
                  <span>Top Recommended Crops</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {farmerFarm.elevationMeters}m elevation · Maha season
                </p>
              </div>
              <Link
                href="/farmer/crop-recommendations"
                className="text-xs font-medium text-emerald-600 hover:text-emerald-700 inline-flex items-center gap-1"
              >
                <span>View All</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-2.5">
              {recommendations.slice(0, 4).map((rec) => (
                <div
                  key={rec.crop.id}
                  className="p-3.5 rounded-lg bg-slate-50/70 border border-slate-200/80 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-sm text-slate-900">{rec.crop.name}</span>
                    <span className="badge bg-emerald-50 text-emerald-700">
                      {rec.suitabilityScore === null ? "Needs verified data" : `${rec.suitabilityScore}%`}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>Farmgate: <strong className="text-slate-800">{rec.expectedMarketPriceLKR === null ? "Not available" : `Rs. ${rec.expectedMarketPriceLKR}/kg`}</strong></span>
                    <span>{rec.cultivationDurationDays}</span>
                  </div>
                  {rec.oversupplyRisk && (
                    <div className="text-xs text-red-600 font-medium flex items-center gap-1.5 pt-0.5">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      <span>Oversupply warning: consider alternatives</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <Link href="/farmer/crop-recommendations" className="btn-primary w-full text-xs">
            <span>Full Suitability Analysis</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Active Cultivations & Market Prices */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 card space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-base text-slate-900 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-emerald-600" />
                <span>Active Cultivations</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">Maha 2026/27 growth stages</p>
            </div>
            <Link
              href="/farmer/cultivations"
              className="text-xs font-medium text-emerald-600 hover:text-emerald-700 inline-flex items-center gap-1"
            >
              <span>Manage</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {farmerFarm.activeCrops.map((crop, i) => {
              const pct =
                crop.status === "Harvesting"
                  ? "95%"
                  : crop.status === "Maturity"
                  ? "75%"
                  : crop.status === "Flowering"
                  ? "50%"
                  : "25%";

              return (
                <div key={i} className="p-3.5 rounded-lg bg-slate-50/70 border border-slate-200/80 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-sm text-slate-900">
                      {crop.cropName}{" "}
                      <span className="text-xs font-normal text-slate-500">({crop.acres} ac)</span>
                    </span>
                    <span className="badge bg-emerald-50 text-emerald-700">{crop.status}</span>
                  </div>
                  <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-emerald-600 h-full rounded-full" style={{ width: pct }} />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                    <span>Harvest: {crop.expectedHarvestDate}</span>
                    <span className="font-medium text-slate-900">{formatKg(crop.expectedYieldKg)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-6 card space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-base text-slate-900 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-600" />
                <span>Wholesale Market Prices</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">Illustrative prices · no live market feed</p>
            </div>
            <Link
              href="/farmer/market-prices"
              className="text-xs font-medium text-emerald-600 hover:text-emerald-700 inline-flex items-center gap-1"
            >
              <span>Full Bulletin</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {DEMO_MARKET_PRICES.slice(0, 5).map((price) => (
              <div key={price.id} className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-medium text-sm text-slate-900 truncate">{price.cropName}</div>
                  <div className="text-xs text-slate-500 truncate">{price.marketName}</div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right">
                    <div className="font-semibold text-sm text-slate-900">
                      Rs. {price.wholesalePriceLKR}
                    </div>
                    <div className="text-2xs text-slate-400">/ kg</div>
                  </div>
                  <span
                    className={`badge ${
                      price.trend === "Up"
                        ? "bg-emerald-50 text-emerald-700"
                        : price.trend === "Down"
                        ? "bg-red-50 text-red-700"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {price.priceChangeDailyPct > 0
                      ? `+${price.priceChangeDailyPct}%`
                      : `${price.priceChangeDailyPct}%`}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
