"use client";

import React, { useState, useEffect } from "react";
import { SRI_LANKA_DISTRICTS } from "@/lib/data/sriLankaDistricts";
import type { DistrictWeatherReport } from "@/lib/intelligence/weatherService";
import { CloudSun, CloudRain, Droplets, Wind, AlertTriangle, Calendar, ShieldCheck } from "lucide-react";

export default function WeatherClimatePage() {
  const [districtId, setDistrictId] = useState("nuwara-eliya");
  const [weatherData, setWeatherData] = useState<DistrictWeatherReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError(null);
    fetch(`/api/weather?district=${encodeURIComponent(districtId)}`)
      .then(async (response) => {
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error || "Weather is unavailable.");
        return payload.report as DistrictWeatherReport;
      })
      .then((report) => { if (active) setWeatherData(report); })
      .catch(() => { if (active) setLoadError("Weather information is temporarily unavailable. Follow official government warnings and instructions."); })
      .finally(() => { if (active) setLoading(false); });
    return () => {
      active = false;
    };
  }, [districtId]);

  const currentDistrict =
    SRI_LANKA_DISTRICTS.find((d) => d.id === districtId) || SRI_LANKA_DISTRICTS[0];

  return (
    <div className="space-y-6">
      <div className="card border-l-4 border-l-emerald-600 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Climate & Weather
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            District-centre forecast from Open-Meteo; this is not an exact farm GPS forecast.
          </p>
        </div>

        <div className="w-full sm:w-64">
          <label className="label">District</label>
          <select
            value={districtId}
            onChange={(e) => setDistrictId(e.target.value)}
            className="select"
          >
            {SRI_LANKA_DISTRICTS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} ({d.climateZone})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
        Weather forecasts are advisory and are not official Sri Lankan warnings. This page does not calculate flood or drought risk. Follow official government warnings and instructions.
      </div>

      {loading ? (
        <div className="card h-48 flex items-center justify-center text-sm text-slate-500">
          Loading weather data for {currentDistrict.name}...
        </div>
      ) : loadError ? (
        <div className="card text-sm text-slate-600" role="status">{loadError}</div>
      ) : weatherData ? (
        <div className="space-y-6">
          {weatherData.dataStatus === "UNAVAILABLE" && (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">Current weather feed unavailable. No fallback sample forecast is shown.</div>
          )}
          {/* Current Weather */}
          <div className="card grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-4 flex items-center gap-4 pb-4 lg:pb-0 lg:pr-6 border-b lg:border-b-0 lg:border-r border-slate-100">
              <div className="w-14 h-14 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <CloudSun className="w-7 h-7" />
              </div>
              <div>
                <div className="text-3xl font-bold text-slate-900">{weatherData.current.tempC === null ? "—" : `${weatherData.current.tempC}°C`}</div>
                <div className="text-sm font-medium text-slate-700">{weatherData.current.condition}</div>
                <div className="text-xs text-slate-400">
                  {weatherData.current.feelsLikeC === null ? "" : `Feels like ${weatherData.current.feelsLikeC}°C · `}{weatherData.dataSource} · {weatherData.lastUpdated === "Unavailable" ? weatherData.lastUpdated : new Date(weatherData.lastUpdated).toLocaleString()}
                </div>
              </div>
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200/70">
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <Droplets className="w-3.5 h-3.5 text-blue-600" />
                  <span>Humidity</span>
                </div>
                <div className="text-xl font-semibold text-slate-900 mt-1">
                  {weatherData.current.humidityPct === null ? "—" : `${weatherData.current.humidityPct}%`}
                </div>
              </div>

              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200/70">
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <CloudRain className="w-3.5 h-3.5 text-emerald-600" />
                  <span>24h Rainfall</span>
                </div>
                <div className="text-xl font-semibold text-slate-900 mt-1">
                  {weatherData.current.rainfallPast24hMm === null ? "—" : `${weatherData.current.rainfallPast24hMm} mm`}
                </div>
              </div>

              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200/70">
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <Wind className="w-3.5 h-3.5 text-slate-600" />
                  <span>Wind Speed</span>
                </div>
                <div className="text-xl font-semibold text-slate-900 mt-1">
                  {weatherData.current.windSpeedKmh === null ? "—" : `${weatherData.current.windSpeedKmh} km/h`}
                </div>
              </div>
            </div>
          </div>

          {/* Alerts */}
          <div className="space-y-3">
            {weatherData.climateAlerts.map((alert, i) => (
              <div
                key={i}
                className={`p-4 rounded-xl border space-y-1 ${
                  alert.severity === "High"
                    ? "bg-red-50/70 border-red-200 text-red-900"
                    : alert.severity === "Moderate"
                    ? "bg-amber-50/70 border-amber-200 text-amber-900"
                    : "bg-emerald-50/70 border-emerald-200 text-emerald-900"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-semibold text-sm">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{alert.title}</span>
                  </div>
                  <span className="badge bg-white text-slate-700">{alert.severity}</span>
                </div>
                <p className="text-xs opacity-90">{alert.description}</p>
                <p className="text-xs font-medium pt-1">Action: {alert.recommendedAction}</p>
              </div>
            ))}
            {weatherData.climateAlerts.length === 0 && weatherData.dataStatus === "UNAVAILABLE" && (
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">No advisory generated because the weather feed is unavailable.</div>
            )}
          </div>

          {/* 7-Day Forecast (horizontal scroll on mobile, 7 cols on lg) */}
          <div className="card space-y-4">
            <div>
              <h2 className="font-semibold text-base text-slate-900">
                7-Day Forecast ({currentDistrict.name})
              </h2>
              <p className="text-xs text-slate-500">
                Forecast only · check official alerts before field work
              </p>
            </div>

            <div className="flex lg:grid lg:grid-cols-7 gap-3 overflow-x-auto pb-2 lg:pb-0">
              {weatherData.forecast7Days.length === 0 && <div className="text-xs text-slate-500">Forecast unavailable.</div>}
              {weatherData.forecast7Days.map((day, idx) => (
                <div
                  key={idx}
                  className="min-w-[120px] lg:min-w-0 p-3.5 rounded-lg bg-slate-50 border border-slate-200/70 text-center space-y-2 shrink-0"
                >
                  <div className="text-xs font-semibold text-slate-900">{day.dayName}</div>
                  <div className="text-2xs text-slate-400">{day.date.slice(5)}</div>
                  <CloudSun className="w-6 h-6 text-emerald-600 mx-auto" />
                  <div className="text-xs font-semibold text-slate-900">
                    {day.tempMaxC}° / {day.tempMinC}°
                  </div>
                  <div className="pt-2 border-t border-slate-200/70 text-2xs space-y-0.5">
                    <div className="text-blue-600 font-medium">{day.rainfallMm} mm</div>
                    <div className="text-slate-400">{day.precipitationProbability}% prob</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Advisories */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            <div className="card space-y-1.5">
              <h3 className="font-semibold text-sm text-slate-900 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-emerald-600" />
                <span>Harvesting Advisory</span>
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">{weatherData.harvestingAdvisory}</p>
            </div>

            <div className="card space-y-1.5">
              <h3 className="font-semibold text-sm text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Cultivation Advice</span>
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">{weatherData.cultivationAdvice}</p>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
