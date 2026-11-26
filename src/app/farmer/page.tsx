"use client";

import React from "react";
import Link from "next/link";
import useSWR from "swr";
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
import { swrFetcher } from "@/lib/client/fetcher";
import { formatKg } from "@/lib/utils";
import { SriLankaMap } from "@/components/maps/SriLankaMap";
import {
  Card,
  StatCard,
  PageHeader,
  StatusPill,
  SourceBadge,
  EmptyState,
  ErrorState,
  Skeleton,
} from "@/components/ui";
import type { DistrictWeatherReport } from "@/lib/shared/weatherTypes";
import type { RecommendationResult } from "@/lib/shared/cropTypes";
import { useLanguage } from "@/components/shared/LanguageContext";

interface FarmerDashboardData {
  user: { name: string; district?: string };
  primaryFarm: {
    _id: string;
    name: string;
    districtId: string;
    districtName: string;
    agroZone: string;
    elevationM: number;
    landSizeAcres: number;
    soilType: string;
    soilPh: number;
    waterSource: string;
    location: { coordinates: [number, number] };
  } | null;
  farmCount: number;
  cultivations: Array<{
    _id: string;
    cropId: string;
    cropName: string;
    acres: number;
    expectedHarvestDate: string;
    expectedYieldKg: number;
    status: string;
  }>;
  totalExpectedHarvestKg: number;
  openBuyerRequirementsCount: number;
  unreadNotifications: number;
  weather: DistrictWeatherReport;
  recommendations: RecommendationResult[];
  marketPrices: Array<{
    marketId: string;
    cropId: string;
    cropName: string;
    marketName: string;
    wholesale: number;
    priceChangeDailyPct: number;
    trend: "Up" | "Down" | "Stable";
    source: string;
    asOf: string;
  }>;
}

export default function FarmerDashboardPage() {
  const { t } = useLanguage();
  const { data, error, isLoading, mutate } = useSWR<FarmerDashboardData>(
    "/api/farmer/dashboard",
    swrFetcher
  );

  const { data: riskRes } = useSWR<{
    items: Array<{
      diseaseRuleId: string;
      cropName: string;
      diseaseName: string;
      riskLevel: "Low" | "Moderate" | "High";
      riskScore: number;
      drivers: string[];
      citationUrl: string;
    }>;
  }>(
    data?.primaryFarm?.districtId
      ? `/api/disease-risk?districtId=${encodeURIComponent(data.primaryFarm.districtId)}`
      : null,
    swrFetcher
  );

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-24 w-full rounded-xl" />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Skeleton className="lg:col-span-7 h-96 rounded-xl" />
          <Skeleton className="lg:col-span-5 h-96 rounded-xl" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <ErrorState
        title="Unable to load dashboard"
        message={error?.message || "Could not fetch your farm summary."}
        onRetry={() => mutate()}
      />
    );
  }

  const { primaryFarm, cultivations, weather, recommendations, marketPrices } = data;
  const topAlert = weather.climateAlerts[0];

  return (
    <div className="space-y-6">
      <PageHeader
        title={t.common.greeting.replace("{name}", data.user.name)}
        description={
          primaryFarm
            ? `${primaryFarm.name} · ${primaryFarm.districtName} (${primaryFarm.agroZone}) · ${primaryFarm.elevationM}m`
            : "No farm registered yet. Configure your farm profile to unlock tailored intelligence."
        }
        badge={
          <StatusPill
            status={primaryFarm ? "Maha 2026/27 Active" : "Setup Needed"}
            tone={primaryFarm ? "success" : "warning"}
          />
        }
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            <Link href="/farmer/crop-recommendations" className="btn-primary text-xs sm:text-sm">
              <Sprout className="w-4 h-4" aria-hidden="true" />
              <span>Crop Recommendations</span>
            </Link>
            <Link href="/farmer/harvest" className="btn-secondary text-xs sm:text-sm">
              <Package className="w-4 h-4" aria-hidden="true" />
              <span>Register Harvest</span>
            </Link>
          </div>
        }
      />

      {/* 6 Key Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <StatCard
          label="Registered Land"
          value={primaryFarm ? `${primaryFarm.landSizeAcres} ac` : "0 ac"}
          hint={`${data.farmCount} farm(s)`}
        />
        <StatCard
          label="Active Plots"
          value={cultivations.length}
          hint={
            cultivations.length > 0
              ? cultivations
                  .slice(0, 2)
                  .map((c) => c.cropName.split(" ")[0])
                  .join(", ")
              : "None active"
          }
        />
        <StatCard
          label="Expected Harvest"
          value={formatKg(data.totalExpectedHarvestKg)}
          hint="Active cultivations"
        />
        <StatCard
          label="Buyer Demands"
          value={data.openBuyerRequirementsCount}
          hint="Active requirements"
        />
        <StatCard
          label="Weather Outlook"
          value={weather.current.tempC !== null ? `${weather.current.tempC}°C` : "—"}
          hint={weather.current.condition}
        />
        <StatCard
          label="Notifications"
          value={data.unreadNotifications}
          hint={topAlert ? topAlert.severity + " weather watch" : "All clear"}
        />
      </div>

      {/* Map & Recommended Crops */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7 space-y-4 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-semibold text-base text-slate-900 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                <span>Farm Location & Regional Plots</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {primaryFarm
                  ? `${primaryFarm.districtName} (${primaryFarm.agroZone})`
                  : "Sri Lanka Agro-Ecological Overview"}
              </p>
            </div>
            <Link
              href="/farmer/my-farm"
              className="text-xs font-medium text-emerald-700 hover:underline inline-flex items-center gap-1"
            >
              <span>Manage</span>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          <SriLankaMap
            selectedDistrictId={primaryFarm?.districtId}
            highlightedFarmId={primaryFarm?._id}
            farms={
              primaryFarm
                ? [
                    {
                      id: primaryFarm._id,
                      name: primaryFarm.name,
                      districtName: primaryFarm.districtName,
                      agroZone: primaryFarm.agroZone,
                      landSizeAcres: primaryFarm.landSizeAcres,
                      waterSource: primaryFarm.waterSource,
                      lng: primaryFarm.location.coordinates[0],
                      lat: primaryFarm.location.coordinates[1],
                    },
                  ]
                : []
            }
            className="h-[340px] w-full"
          />

          {primaryFarm && (
            <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span>
                Soil: <strong className="text-slate-900">{primaryFarm.soilType} (pH {primaryFarm.soilPh})</strong>
              </span>
              <span>
                Water: <strong className="text-slate-900">{primaryFarm.waterSource}</strong>
              </span>
            </div>
          )}
        </Card>

        <Card className="lg:col-span-5 flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-semibold text-base text-slate-900 flex items-center gap-2">
                  <Sprout className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                  <span>Top Recommended Crops</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {primaryFarm
                    ? `${primaryFarm.elevationM}m elevation · Maha season`
                    : "District baseline · Maha season"}
                </p>
              </div>
              <Link
                href="/farmer/crop-recommendations"
                className="text-xs font-medium text-emerald-700 hover:underline inline-flex items-center gap-1"
              >
                <span>View All</span>
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="space-y-2.5">
              {recommendations.map((rec) => (
                <div
                  key={rec.crop.id}
                  className="p-3.5 rounded-lg bg-slate-50/70 border border-slate-200/80 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-sm text-slate-900">{rec.crop.name}</span>
                    <StatusPill
                      status={
                        rec.suitabilityScore !== null
                          ? `${rec.suitabilityScore}% · ${rec.suitabilityStatus}`
                          : rec.suitabilityStatus
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>
                      Farmgate:{" "}
                      <strong className="text-slate-800">
                        {rec.expectedMarketPriceLKR === null
                          ? "Unverified"
                          : `Rs. ${rec.expectedMarketPriceLKR}/kg`}
                      </strong>
                    </span>
                    <span>{rec.cultivationDurationDays}</span>
                  </div>
                  {rec.oversupplyRisk && (
                    <div className="text-xs text-status-dangerFg font-medium flex items-center gap-1.5 pt-0.5">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Oversupply risk — see alternatives</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <Link href="/farmer/crop-recommendations" className="btn-primary w-full text-xs">
            <span>Full Suitability Analysis</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </Card>
      </div>

      {/* Active Cultivations & Market Prices */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-base text-slate-900 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                <span>Active Cultivations</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">Tracked field plots</p>
            </div>
            <Link
              href="/farmer/cultivations"
              className="text-xs font-medium text-emerald-700 hover:underline inline-flex items-center gap-1"
            >
              <span>Manage</span>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          {cultivations.length === 0 ? (
            <EmptyState
              title="No active cultivations"
              description="Add a plot from your recommendations or Cultivations page."
              action={
                <Link href="/farmer/cultivations" className="btn-secondary text-xs">
                  Add Cultivation
                </Link>
              }
            />
          ) : (
            <div className="space-y-3">
              {cultivations.slice(0, 4).map((crop) => {
                const pct =
                  crop.status === "Harvesting"
                    ? "95%"
                    : crop.status === "Maturity"
                      ? "75%"
                      : crop.status === "Flowering"
                        ? "50%"
                        : "25%";

                return (
                  <div
                    key={crop._id}
                    className="p-3.5 rounded-lg bg-slate-50/70 border border-slate-200/80 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-sm text-slate-900">
                        {crop.cropName}{" "}
                        <span className="text-xs font-normal text-slate-500">({crop.acres} ac)</span>
                      </span>
                      <StatusPill status={crop.status} />
                    </div>
                    <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-emerald-600 h-full rounded-full" style={{ width: pct }} />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                      <span>
                        Harvest:{" "}
                        {new Date(crop.expectedHarvestDate).toLocaleDateString("en-LK")}
                      </span>
                      <span className="font-medium text-slate-900">
                        {formatKg(crop.expectedYieldKg)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <Card className="lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-semibold text-base text-slate-900 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                <span>Wholesale Market Prices</span>
              </h2>
              <div className="mt-1">
                <SourceBadge
                  source={marketPrices[0]?.source || "demo"}
                  asOfDate={marketPrices[0]?.asOf}
                  verified={marketPrices[0]?.source !== "demo"}
                />
              </div>
            </div>
            <Link
              href="/farmer/market-prices"
              className="text-xs font-medium text-emerald-700 hover:underline inline-flex items-center gap-1"
            >
              <span>Full Bulletin</span>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          {marketPrices.length === 0 ? (
            <EmptyState
              title="No market prices loaded"
              description="No price entries found in the database."
            />
          ) : (
            <div className="divide-y divide-slate-100">
              {marketPrices.map((price, idx) => (
                <div key={`${price.marketId}-${price.cropId}-${idx}`} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-medium text-sm text-slate-900 truncate">{price.cropName}</div>
                    <div className="text-xs text-slate-500 truncate">{price.marketName}</div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <div className="font-semibold text-sm text-slate-900">
                        Rs. {price.wholesale}
                      </div>
                      <div className="text-2xs text-slate-500">/ kg</div>
                    </div>
                    <StatusPill
                      status={`${price.priceChangeDailyPct > 0 ? "+" : ""}${price.priceChangeDailyPct}%`}
                      tone={
                        price.trend === "Up"
                          ? "success"
                          : price.trend === "Down"
                            ? "danger"
                            : "neutral"
                      }
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Weather-Driven Disease Risk Watch (Part A) */}
      {(riskRes?.items?.length ?? 0) > 0 && (
        <Card className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-semibold text-base text-slate-900">
                Seasonal Disease Risk Watch — {primaryFarm?.districtName || "Your District"}
              </h2>
              <p className="text-xs text-slate-500">
                Rule-based weather alerts citing Sri Lanka Dept. of Agriculture guides (advisory only)
              </p>
            </div>
            <Link
              href="/farmer/weather"
              className="text-xs font-medium text-emerald-700 hover:underline inline-flex items-center gap-1"
            >
              <span>Full Risk Outlook</span>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {riskRes!.items.slice(0, 3).map((r) => (
              <div
                key={r.diseaseRuleId}
                className="p-3 rounded-lg bg-slate-50/80 border border-slate-200/80 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-sm text-slate-900">{r.diseaseName}</span>
                  <StatusPill
                    status={`${r.riskLevel} (${r.riskScore})`}
                    tone={
                      r.riskLevel === "High"
                        ? "danger"
                        : r.riskLevel === "Moderate"
                          ? "warning"
                          : "success"
                    }
                  />
                </div>
                <div className="text-xs text-slate-600">{r.cropName}</div>
                <p className="text-2xs text-slate-500 line-clamp-2">{r.drivers[0]}</p>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
