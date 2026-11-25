"use client";

import React, { useEffect, useState } from "react";
import useSWR from "swr";
import {
  CloudSun,
  CloudRain,
  Droplets,
  Wind,
  AlertTriangle,
  Calendar,
  ShieldCheck,
  Bug,
  ExternalLink,
} from "lucide-react";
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

  return (
    <div className="space-y-6">
      <PageHeader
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
          <div className="w-full sm:w-64">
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
          <Skeleton className="h-36 w-full rounded-xl" />
          <Skeleton className="h-48 w-full rounded-xl" />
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
              className="rounded-lg border border-status-warningBorder bg-status-warningBg p-3.5 text-xs text-status-warningFg font-medium"
            >
              {weatherData.dataStatus === "OFFLINE_ESTIMATE"
                ? `Offline estimate: showing cached Open-Meteo snapshot (${weatherData.cacheAgeMinutes ?? "?"} minutes old) because live Open-Meteo could not be reached.`
                : "Live weather feed is currently unavailable and no recent cached snapshot exists. Follow official Sri Lanka Department of Meteorology advisories."}
            </div>
          )}

          <Card className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-4 flex items-center gap-4 pb-4 lg:pb-0 lg:pr-6 border-b lg:border-b-0 lg:border-r border-slate-100">
              <div className="w-14 h-14 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <CloudSun className="w-7 h-7" aria-hidden="true" />
              </div>
              <div>
                <div className="text-3xl font-bold text-slate-900">
                  {weatherData.current.tempC === null ? "—" : `${weatherData.current.tempC}°C`}
                </div>
                <div className="text-sm font-medium text-slate-700">{weatherData.current.condition}</div>
                <div className="mt-1">
                  <SourceBadge
                    source={weatherData.dataSource}
                    asOfDate={weatherData.lastUpdated === "Unavailable" ? null : weatherData.lastUpdated}
                    verified={weatherData.dataStatus === "LIVE"}
                    stale={weatherData.dataStatus === "OFFLINE_ESTIMATE"}
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200/70">
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <Droplets className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" />
                  <span>Humidity</span>
                </div>
                <div className="text-xl font-semibold text-slate-900 mt-1">
                  {weatherData.current.humidityPct === null ? "—" : `${weatherData.current.humidityPct}%`}
                </div>
              </div>

              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200/70">
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <CloudRain className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                  <span>24h Rainfall</span>
                </div>
                <div className="text-xl font-semibold text-slate-900 mt-1">
                  {weatherData.current.rainfallPast24hMm === null
                    ? "—"
                    : `${weatherData.current.rainfallPast24hMm} mm`}
                </div>
              </div>

              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200/70">
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <Wind className="w-3.5 h-3.5 text-slate-600" aria-hidden="true" />
                  <span>Wind Speed</span>
                </div>
                <div className="text-xl font-semibold text-slate-900 mt-1">
                  {weatherData.current.windSpeedKmh === null
                    ? "—"
                    : `${weatherData.current.windSpeedKmh} km/h`}
                </div>
              </div>
            </div>
          </Card>

          {weatherData.climatology && (
            <Card className="p-4 bg-slate-50/70 border border-slate-200 flex flex-wrap items-center justify-between gap-4 text-xs">
              <div className="space-y-0.5">
                <div className="font-semibold text-slate-900">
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
              <SourceBadge source={weatherData.climatology.source} verified={true} />
            </Card>
          )}

          {/* Part A: Weather-Driven Crop Disease Risk */}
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
                    className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/70 space-y-2"
                  >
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
                    <div className="pt-1 border-t border-slate-200/70 flex items-center justify-between text-2xs text-slate-500">
                      <a
                        href={r.citationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-emerald-700 hover:underline truncate"
                      >
                        <span className="truncate">{r.citationTitle}</span>
                        <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <div className="space-y-3">
            {weatherData.climateAlerts.map((alert, i) => (
              <div
                key={i}
                className={`p-4 rounded-xl border space-y-1 ${
                  alert.severity === "High"
                    ? "bg-status-dangerBg border-status-dangerBorder text-status-dangerFg"
                    : alert.severity === "Moderate"
                      ? "bg-status-warningBg border-status-warningBorder text-status-warningFg"
                      : "bg-status-successBg border-status-successBorder text-status-successFg"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-semibold text-sm">
                    <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{alert.title}</span>
                  </div>
                  <StatusPill status={alert.severity} />
                </div>
                <p className="text-xs opacity-90">{alert.description}</p>
                <p className="text-xs font-medium pt-1">Action: {alert.recommendedAction}</p>
              </div>
            ))}
          </div>

          <Card className="space-y-4">
            <div>
              <h2 className="font-semibold text-base text-slate-900">
                7-Day Forecast ({currentDistrict?.name || weatherData.districtName})
              </h2>
              <p className="text-xs text-slate-500">
                Advisory weather forecast · confirm warnings with official Sri Lanka Meteorology notices
              </p>
            </div>

            <div className="flex lg:grid lg:grid-cols-7 gap-3 overflow-x-auto pb-2 lg:pb-0">
              {weatherData.forecast7Days.length === 0 && (
                <div className="text-xs text-slate-500">7-day forecast unavailable.</div>
              )}
              {weatherData.forecast7Days.map((day, idx) => (
                <div
                  key={idx}
                  className="min-w-[125px] lg:min-w-0 p-3.5 rounded-lg bg-slate-50 border border-slate-200/70 text-center space-y-2 shrink-0"
                >
                  <div className="text-xs font-semibold text-slate-900">{day.dayName}</div>
                  <div className="text-2xs text-slate-500">{day.date.slice(5)}</div>
                  <CloudSun className="w-6 h-6 text-emerald-600 mx-auto" aria-hidden="true" />
                  <div className="text-2xs text-slate-600 truncate" title={day.condition}>
                    {day.condition}
                  </div>
                  <div className="text-xs font-semibold text-slate-900">
                    {day.tempMaxC}° / {day.tempMinC}°
                  </div>
                  <div className="pt-2 border-t border-slate-200/70 text-2xs space-y-0.5">
                    <div className="text-blue-600 font-medium">{day.rainfallMm} mm</div>
                    <div className="text-slate-500">{day.precipitationProbability}% prob</div>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            <Card className="space-y-1.5">
              <h3 className="font-semibold text-sm text-slate-900 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                <span>Harvesting Advisory</span>
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">{weatherData.harvestingAdvisory}</p>
            </Card>

            <Card className="space-y-1.5">
              <h3 className="font-semibold text-sm text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                <span>Cultivation Advice</span>
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">{weatherData.cultivationAdvice}</p>
            </Card>
          </div>
        </div>
      ) : null}
    </div>
  );
}
