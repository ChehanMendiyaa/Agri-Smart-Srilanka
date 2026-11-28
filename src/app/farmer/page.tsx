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
  Users,
  Bell,
  Sun,
  Cloud,
  CloudSun,
  CloudRain,
  CloudFog,
  CloudLightning,
  Droplets,
  Wind,
  Umbrella,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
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
  CropImage,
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

function weatherIcon(code: number | undefined): LucideIcon {
  if (code === undefined) return CloudSun;
  if (code <= 1) return Sun;
  if (code <= 3) return CloudSun;
  if (code <= 48) return CloudFog;
  if (code >= 95) return CloudLightning;
  if (code >= 51) return CloudRain;
  return Cloud;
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
        <Skeleton className="h-52 w-full rounded-2xl" />
        <div className="grid grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6 gap-3 sm:gap-4">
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
      <section className="relative isolate overflow-hidden rounded-2xl text-white shadow-[var(--shadow-float)]">
        <Image
          src="/images/login-tea-hills.jpg"
          alt=""
          fill
          priority
          sizes="(min-width: 1280px) 1100px, 100vw"
          className="login-bg-zoom -z-20 object-cover"
        />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0b2416]/90 via-[#0f3320]/70 to-[#0b2416]/25" />
        <div className="flex flex-col gap-6 p-6 sm:p-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <StatusPill
              status={primaryFarm ? "Maha 2026/27 Active" : "Setup Needed"}
              tone={primaryFarm ? "success" : "warning"}
            />
            <h1 className="text-3xl font-bold tracking-tight drop-shadow sm:text-4xl">
              {t.common.greeting.replace("{name}", data.user.name)}
            </h1>
            <p className="text-sm text-white/85 sm:text-base">
              {primaryFarm
                ? `${primaryFarm.name} · ${primaryFarm.districtName} (${primaryFarm.agroZone}) · ${primaryFarm.elevationM}m`
                : "No farm registered yet. Configure your farm profile to unlock tailored intelligence."}
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <Link href="/farmer/crop-recommendations" className="btn bg-white px-4 py-2.5 text-xs text-emerald-900 shadow hover:bg-emerald-50 sm:text-sm">
                <Sprout className="w-4 h-4" aria-hidden="true" />
                <span>Crop Recommendations</span>
              </Link>
              <Link href="/farmer/harvest" className="btn border border-white/40 bg-white/10 px-4 py-2.5 text-xs text-white backdrop-blur hover:bg-white/20 sm:text-sm">
                <Package className="w-4 h-4" aria-hidden="true" />
                <span>Register Harvest</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6 Key Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6 gap-3 sm:gap-4">
        <StatCard
          tone="green"
          icon={<MapPin aria-hidden="true" />}
          label="Registered Land"
          value={primaryFarm ? `${primaryFarm.landSizeAcres} ac` : "0 ac"}
          hint={`${data.farmCount} farm(s)`}
        />
        <StatCard
          tone="amber"
          icon={<Sprout aria-hidden="true" />}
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
          tone="teal"
          icon={<Package aria-hidden="true" />}
          label="Expected Harvest"
          value={formatKg(data.totalExpectedHarvestKg)}
          hint="Active cultivations"
        />
        <StatCard
          tone="violet"
          icon={<Users aria-hidden="true" />}
          label="Buyer Demands"
          value={data.openBuyerRequirementsCount}
          hint="Active requirements"
        />
        <StatCard
          tone="blue"
          icon={<CloudSun aria-hidden="true" />}
          label="Weather Outlook"
          value={weather.current.tempC !== null ? `${weather.current.tempC}°C` : "—"}
          hint={weather.current.condition}
        />
        <StatCard
          tone="red"
          icon={<Bell aria-hidden="true" />}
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

        <Card className="lg:col-span-5 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-semibold text-base text-slate-900 flex items-center gap-2">
              <CloudSun className="w-4 h-4 text-sky-600" aria-hidden="true" />
              <span>{t.common.weatherForecast}</span>
            </h2>
            <Link
              href="/farmer/weather"
              className="text-xs font-medium text-emerald-700 hover:underline inline-flex items-center gap-1"
            >
              <span>{t.common.viewAll}</span>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
          <div className="flex items-center gap-4 rounded-xl bg-gradient-to-br from-sky-50 via-white to-amber-50 p-4 ring-1 ring-sky-100">
            {(() => {
              const NowIcon = weatherIcon(weather.current.weatherCode);
              return <NowIcon className="h-14 w-14 shrink-0 text-amber-500" aria-hidden="true" />;
            })()}
            <div className="min-w-0">
              <p className="data-number text-4xl font-bold tracking-tight text-slate-950">
                {weather.current.tempC !== null ? `${weather.current.tempC}°C` : "—"}
              </p>
              <p className="text-sm text-slate-600">{weather.current.condition}</p>
              <p className="text-xs text-slate-500 flex items-center gap-1">
                <MapPin className="w-3 h-3" aria-hidden="true" />
                {weather.districtName}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-lg bg-slate-50 p-2">
              <Droplets className="mx-auto mb-1 h-4 w-4 text-sky-600" aria-hidden="true" />
              <p className="text-slate-500">{t.common.humidity}</p>
              <p className="font-semibold text-slate-900">
                {weather.current.humidityPct !== null ? `${weather.current.humidityPct}%` : "—"}
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 p-2">
              <Wind className="mx-auto mb-1 h-4 w-4 text-teal-600" aria-hidden="true" />
              <p className="text-slate-500">{t.common.wind}</p>
              <p className="font-semibold text-slate-900">
                {weather.current.windSpeedKmh !== null ? `${weather.current.windSpeedKmh} km/h` : "—"}
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 p-2">
              <Umbrella className="mx-auto mb-1 h-4 w-4 text-indigo-600" aria-hidden="true" />
              <p className="text-slate-500">{t.common.rainChance}</p>
              <p className="font-semibold text-slate-900">
                {weather.forecast7Days[0] ? `${weather.forecast7Days[0].precipitationProbability}%` : "—"}
              </p>
            </div>
          </div>
          {weather.forecast7Days.length > 0 ? (
            <div className="grid grid-cols-5 gap-1.5">
              {weather.forecast7Days.slice(0, 5).map((day) => {
                const DayIcon = weatherIcon(day.weatherCode);
                return (
                  <div
                    key={day.date}
                    className="flex flex-col items-center gap-1 rounded-lg border border-slate-100 py-2.5 text-xs transition-colors hover:border-sky-200 hover:bg-sky-50/60"
                  >
                    <span className="font-medium text-slate-600">{day.dayName.slice(0, 3)}</span>
                    <DayIcon className="h-5 w-5 text-amber-500" aria-hidden="true" />
                    <span className="data-number font-semibold text-slate-900">{Math.round(day.tempMaxC)}°</span>
                    <span className="data-number text-slate-400">{Math.round(day.tempMinC)}°</span>
                  </div>
                );
              })}
            </div>
          ) : null}
          <SourceBadge source={weather.dataSource} />
        </Card>

        <Card className="lg:col-span-12 xl:col-span-4 flex flex-col justify-between space-y-4">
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
                  className="group flex gap-3 p-3 rounded-xl bg-slate-50/70 border border-slate-200/80 transition-colors hover:border-emerald-200 hover:bg-emerald-50/40"
                >
                  <CropImage cropId={rec.crop.id} alt={rec.crop.name} />
                  <div className="min-w-0 flex-1 space-y-1.5">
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
                </div>
              ))}
            </div>
          </div>

          <Link href="/farmer/crop-recommendations" className="btn-primary w-full text-xs">
            <span>Full Suitability Analysis</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </Card>

      {/* Active Cultivations & Market Prices */}
        <Card className="lg:col-span-6 xl:col-span-4 space-y-4">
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
                    className="group flex gap-3 p-3 rounded-xl bg-slate-50/70 border border-slate-200/80 transition-colors hover:border-emerald-200 hover:bg-emerald-50/40"
                  >
                    <CropImage cropId={crop.cropId} alt={crop.cropName} />
                    <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-sm text-slate-900">
                        {crop.cropName}{" "}
                        <span className="text-xs font-normal text-slate-500">({crop.acres} ac)</span>
                      </span>
                      <StatusPill status={crop.status} />
                    </div>
                    <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                      <div className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-lime-400 transition-[width] duration-700" style={{ width: pct }} />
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
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <Card className="lg:col-span-6 xl:col-span-4 space-y-4">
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
                <div key={`${price.marketId}-${price.cropId}-${idx}`} className="group py-3 flex items-center justify-between gap-3">
                  <CropImage cropId={price.cropId} alt={price.cropName} className="h-10 w-10" />
                  <div className="min-w-0 flex-1">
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
