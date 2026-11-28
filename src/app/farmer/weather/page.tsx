"use client";

import React, { useEffect, useState } from "react";
import useSWR from "swr";
import {
  CloudRain,
  Droplets,
  Wind,
  Umbrella,
  AlertTriangle,
  Calendar,
  ShieldCheck,
  Bug,
  ExternalLink,
  MapPin,
  History,
} from "lucide-react";
import { weatherIcon, weatherIconColor } from "@/lib/client/weatherIcon";
import { useLanguage } from "@/components/shared/LanguageContext";
import { swrFetcher } from "@/lib/client/fetcher";
import type { DistrictWeatherReport } from "@/lib/shared/weatherTypes";
import type { DistrictOption } from "@/components/maps/FarmLocationPicker";
import {
  Card,
  PageHeader,
  StatusPill,
  SourceBadge,
  Field,
  Select,
  Skeleton,
  ErrorState,
  StatCard,
  CropImage,
} from "@/components/ui";

interface DiseaseRiskItem {
  districtId: string;
  districtName: string;
  cropId: string;
  cropName: string;
  diseaseRuleId: string;
  diseaseName: string;
  pathogenType: string;
  growthStages: string[];
  seasons: string[];
  riskScore: number;
  riskLevel: "Low" | "Moderate" | "High";
  drivers: string[];
  verified: boolean;
  validationStatus: string;
  citationTitle: string;
  citationUrl: string;
  citationPageOrSection: string;
  asOfDate: string;
}

export default function WeatherClimatePage() {
  const { t } = useLanguage();
  const { data: refData } = useSWR<{ districts: DistrictOption[] }>("/api/reference", swrFetcher);
  const { data: farmsData } = useSWR<{ farms: Array<{ districtId: string }> }>("/api/farms", swrFetcher);

  const districts = refData?.districts || [];
  const [districtId, setDistrictId] = useState("nuwara-eliya");

  useEffect(() => {
    const farmDistrict = farmsData?.farms?.[0]?.districtId;
    if (farmDistrict) {
      setDistrictId(farmDistrict);
    }
  }, [farmsData]);

  const {
    data: weatherRes,
    error,
    isLoading,
    mutate,
  } = useSWR<{ report: DistrictWeatherReport }>(
    `/api/weather?district=${encodeURIComponent(districtId)}`,
    swrFetcher
  );

  const { data: riskRes } = useSWR<{ items: DiseaseRiskItem[] }>(
    `/api/disease-risk?districtId=${encodeURIComponent(districtId)}`,
    swrFetcher
  );

  const weatherData = weatherRes?.report;
  const diseaseRisks = riskRes?.items || [];
  const currentDistrict = districts.find((d) => d.id === districtId);

  const NowIcon = weatherIcon(weatherData?.current.weatherCode);
  const today = weatherData?.forecast7Days[0];

  return (
    <div className="space-y-6">
      <PageHeader
        variant="photo"
        title="Climate, Weather & Disease Risk"
        description="Cached 7-day forecast with 10-year ERA5 historical anomaly and rule-based DOA crop disease risk."
        badge={
          weatherData ? (
            <StatusPill
              status={
                weatherData.dataStatus === "LIVE"
                  ? weatherData.cached
                    ? `Live (cached ${weatherData.cacheAgeMinutes ?? 0}m ago)`
                    : "Live Open-Meteo"
                  : weatherData.dataStatus === "OFFLINE_ESTIMATE"
                    ? "Offline estimate (cached)"
                    : "Feed unavailable"
              }
              tone={
                weatherData.dataStatus === "LIVE"
                  ? "success"
                  : weatherData.dataStatus === "OFFLINE_ESTIMATE"
                    ? "warning"
                    : "danger"
              }
            />
          ) : undefined
        }
        actions={
          <div className="w-full rounded-xl bg-white/95 p-3 text-slate-900 shadow-lg sm:w-64">
            <Field label="District" htmlFor="weather-district">
              <Select
                id="weather-district"
                value={districtId}
                onChange={(e) => setDistrictId(e.target.value)}
              >
                {districts.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.climateZone})
                  </option>
                ))}
              </Select>
            </Field>
          </div>
        }
      />

      {isLoading ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <Skeleton className="lg:col-span-5 h-56 w-full rounded-2xl" />
            <div className="lg:col-span-7 grid grid-cols-2 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-24 w-full rounded-xl" />
              ))}
            </div>
          </div>
          <Skeleton className="h-48 w-full rounded-2xl" />
        </div>
      ) : error ? (
        <ErrorState
          title="Weather service unavailable"
          message={error.message}
          onRetry={() => mutate()}
        />
      ) : weatherData ? (
        <div className="space-y-6">
          {weatherData.dataStatus !== "LIVE" && (
            <div
              role="status"
              className="rounded-xl border border-status-warningBorder bg-status-warningBg p-3.5 text-xs text-status-warningFg font-medium"
            >
              {weatherData.dataStatus === "OFFLINE_ESTIMATE"
                ? `Offline estimate: showing cached Open-Meteo snapshot (${weatherData.cacheAgeMinutes ?? "?"} minutes old) because live Open-Meteo could not be reached.`
                : "Live weather feed is currently unavailable and no recent cached snapshot exists. Follow official Sri Lanka Department of Meteorology advisories."}
            </div>
          )}

          {/* Current conditions */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
            <section className="relative isolate overflow-hidden lg:col-span-5 rounded-2xl bg-gradient-to-br from-sky-500 via-sky-600 to-indigo-700 p-6 text-white shadow-[var(--shadow-float)]">
              <div aria-hidden="true" className="absolute -right-10 -top-10 -z-10 h-48 w-48 rounded-full bg-amber-300/30 blur-2xl" />
              <div aria-hidden="true" className="absolute -bottom-16 -left-10 -z-10 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
              <p className="flex items-center gap-1.5 text-sm text-white/85">
                <MapPin className="h-4 w-4" aria-hidden="true" />
                {currentDistrict?.name || weatherData.districtName}
              </p>
              <div className="mt-4 flex items-center gap-5">
                <NowIcon className="h-20 w-20 shrink-0 text-amber-200 drop-shadow-lg agri-sway" aria-hidden="true" />
                <div>
                  <p className="data-number text-5xl font-bold tracking-tight">
                    {weatherData.current.tempC === null ? "—" : `${weatherData.current.tempC}°C`}
                  </p>
                  <p className="mt-1 text-base font-medium text-white/90">{weatherData.current.condition}</p>
                  {today && (
                    <p className="data-number text-sm text-white/75">
                      {Math.round(today.tempMaxC)}° / {Math.round(today.tempMinC)}°
                    </p>
                  )}
                </div>
              </div>
              <div className="mt-5 inline-flex rounded-lg bg-white/90 px-1 py-0.5">
                <SourceBadge
                  source={weatherData.dataSource}
                  asOfDate={weatherData.lastUpdated === "Unavailable" ? null : weatherData.lastUpdated}
                  verified={weatherData.dataStatus === "LIVE"}
                  stale={weatherData.dataStatus === "OFFLINE_ESTIMATE"}
                />
              </div>
            </section>

            <div className="lg:col-span-7 grid grid-cols-2 gap-3 sm:gap-4">
              <StatCard
                tone="blue"
                icon={<Droplets aria-hidden="true" />}
                label="Humidity"
                value={weatherData.current.humidityPct === null ? "—" : `${weatherData.current.humidityPct}%`}
              />
              <StatCard
                tone="teal"
                icon={<CloudRain aria-hidden="true" />}
                label="24h Rainfall"
                value={weatherData.current.rainfallPast24hMm === null ? "—" : `${weatherData.current.rainfallPast24hMm} mm`}
              />
              <StatCard
                tone="violet"
                icon={<Wind aria-hidden="true" />}
                label="Wind Speed"
                value={weatherData.current.windSpeedKmh === null ? "—" : `${weatherData.current.windSpeedKmh} km/h`}
              />
              <StatCard
                tone="amber"
                icon={<Umbrella aria-hidden="true" />}
                label={t.common.rainChance}
                value={today ? `${today.precipitationProbability}%` : "—"}
              />
            </div>
          </div>

          {/* 7-day forecast */}
          <Card className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-semibold text-base text-slate-900 flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-sky-600" aria-hidden="true" />
                  <span>7-Day Forecast ({currentDistrict?.name || weatherData.districtName})</span>
                </h2>
                <p className="text-xs text-slate-500">
                  Advisory weather forecast · confirm warnings with official Sri Lanka Meteorology notices
                </p>
              </div>
            </div>

            <div className="flex lg:grid lg:grid-cols-7 gap-3 overflow-x-auto pb-2 lg:pb-0">
              {weatherData.forecast7Days.length === 0 && (
                <div className="text-xs text-slate-500">7-day forecast unavailable.</div>
              )}
              {weatherData.forecast7Days.map((day, idx) => {
                const DayIcon = weatherIcon(day.weatherCode);
                return (
                  <div
                    key={idx}
                    className={`min-w-[120px] lg:min-w-0 shrink-0 rounded-2xl border p-3.5 text-center space-y-2 transition-all duration-200 hover:-translate-y-1 hover:shadow-md ${
                      idx === 0
                        ? "border-sky-300 bg-gradient-to-b from-sky-50 to-white ring-1 ring-sky-200"
                        : "border-slate-200/80 bg-gradient-to-b from-slate-50 to-white"
                    }`}
                  >
                    <div className="text-xs font-semibold text-slate-900">{day.dayName}</div>
                    <div className="text-2xs text-slate-500">{day.date.slice(5)}</div>
                    <DayIcon className={`w-8 h-8 mx-auto ${weatherIconColor(day.weatherCode)}`} aria-hidden="true" />
                    <div className="text-2xs text-slate-600 truncate" title={day.condition}>
                      {day.condition}
                    </div>
                    <div className="data-number text-sm font-bold text-slate-900">
                      {Math.round(day.tempMaxC)}°
                      <span className="ml-1 font-normal text-slate-400">{Math.round(day.tempMinC)}°</span>
                    </div>
                    <div className="pt-2 border-t border-slate-200/70 text-2xs space-y-1">
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-sky-400 to-blue-600"
                          style={{ width: `${Math.min(100, Math.max(0, day.precipitationProbability))}%` }}
                        />
                      </div>
                      <div className="text-blue-600 font-medium">{day.rainfallMm} mm</div>
                      <div className="text-slate-500">{day.precipitationProbability}% prob</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          {weatherData.climateAlerts.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {weatherData.climateAlerts.map((alert, i) => (
                <div
                  key={i}
                  className={`flex gap-3 p-4 rounded-2xl border ${
                    alert.severity === "High"
                      ? "bg-status-dangerBg border-status-dangerBorder text-status-dangerFg"
                      : alert.severity === "Moderate"
                        ? "bg-status-warningBg border-status-warningBorder text-status-warningFg"
                        : "bg-status-successBg border-status-successBorder text-status-successFg"
                  }`}
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/70">
                    <AlertTriangle className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-semibold text-sm">{alert.title}</span>
                      <StatusPill status={alert.severity} />
                    </div>
                    <p className="text-xs opacity-90">{alert.description}</p>
                    <p className="text-xs font-medium pt-1">Action: {alert.recommendedAction}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Weather-driven crop disease risk */}
          <Card className="space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h2 className="font-semibold text-base text-slate-900 flex items-center gap-2">
                  <Bug className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                  <span>Weather-Driven Disease Risk Outlook</span>
                </h2>
                <p className="text-xs text-slate-500">
                  Rule-based risk computed from Open-Meteo weather against cited DOA/RRDI/HORDI guides (not statistically validated against national incidence data).
                </p>
              </div>
              <StatusPill status="Rule-based DOA model" tone="info" />
            </div>

            {diseaseRisks.length === 0 ? (
              <div className="text-xs text-slate-500">
                No weather disease risk scores computed yet for {currentDistrict?.name || districtId}.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {diseaseRisks.map((r) => (
                  <div
                    key={r.diseaseRuleId}
                    className="group flex gap-3 p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 transition-colors hover:border-emerald-200 hover:bg-emerald-50/40"
                  >
                    <CropImage cropId={r.cropId} alt={r.cropName} className="h-12 w-12" />
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-semibold text-sm text-slate-900">{r.diseaseName}</div>
                          <div className="text-2xs text-slate-500">
                            {r.cropName} · {r.pathogenType}
                          </div>
                        </div>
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
                      <ul className="text-xs text-slate-600 space-y-1 list-disc list-inside">
                        {r.drivers.map((drv, i) => (
                          <li key={i}>{drv}</li>
                        ))}
                      </ul>
                      <div className="pt-1 border-t border-slate-200/70 text-2xs text-slate-500">
                        <a
                          href={r.citationUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex max-w-full items-center gap-1 text-emerald-700 hover:underline"
                        >
                          <span className="truncate">{r.citationTitle}</span>
                          <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {weatherData.climatology && (
            <Card className="flex flex-wrap items-center justify-between gap-4 text-xs">
              <div className="flex items-start gap-3">
                <span className="icon-chip shrink-0">
                  <History className="w-4 h-4" aria-hidden="true" />
                </span>
                <div className="space-y-0.5">
                  <div className="font-semibold text-sm text-slate-900">
                    10-Year Historical Month Baseline ({weatherData.climatology.periodLabel})
                  </div>
                  <div className="text-slate-600">
                    Avg Temp: <strong>{weatherData.climatology.meanTempC}°C</strong>
                    {weatherData.climatology.tempAnomalyC !== null && (
                      <span className="ml-1.5 text-blue-700 font-medium">
                        ({weatherData.climatology.tempAnomalyC >= 0 ? "+" : ""}
                        {weatherData.climatology.tempAnomalyC}°C vs norm)
                      </span>
                    )}{" "}
                    · Monthly Rainfall Avg:{" "}
                    <strong>{weatherData.climatology.meanRainfallMm} mm</strong> (
                    {weatherData.climatology.rainyDaysPerMonth} wet days/mo)
                  </div>
                </div>
              </div>
              <SourceBadge source={weatherData.climatology.source} verified={true} />
            </Card>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            <Card className="flex gap-3 hover-lift">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700 ring-1 ring-amber-100">
                <Calendar className="w-5 h-5" aria-hidden="true" />
              </span>
              <div className="space-y-1.5">
                <h3 className="font-semibold text-sm text-slate-900">Harvesting Advisory</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{weatherData.harvestingAdvisory}</p>
              </div>
            </Card>

            <Card className="flex gap-3 hover-lift">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100">
                <ShieldCheck className="w-5 h-5" aria-hidden="true" />
              </span>
              <div className="space-y-1.5">
                <h3 className="font-semibold text-sm text-slate-900">Cultivation Advice</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{weatherData.cultivationAdvice}</p>
              </div>
            </Card>
          </div>
        </div>
      ) : null}
    </div>
  );
}
