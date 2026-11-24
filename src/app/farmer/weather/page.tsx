"use client";

import React, { useState, useEffect } from "react";
import { SRI_LANKA_DISTRICTS } from "@/lib/data/sriLankaDistricts";
import { getDistrictWeather, DistrictWeatherReport } from "@/lib/intelligence/weatherService";
import {
  CloudSun,
  CloudRain,
  Sun,
  Droplets,
  Wind,
  AlertTriangle,
  ShieldCheck,
  Calendar,
  Clock,
  Sparkles,
  Info,
} from "lucide-react";

export default function WeatherClimatePage() {
  const [districtId, setDistrictId] = useState("nuwara-eliya");
  const [weatherData, setWeatherData] = useState<DistrictWeatherReport | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    getDistrictWeather(districtId).then((res) => {
      if (active) {
        setWeatherData(res);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [districtId]);

  const currentDistrict =
    SRI_LANKA_DISTRICTS.find((d) => d.id === districtId) || SRI_LANKA_DISTRICTS[0];

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-blue-900 via-emerald-900 to-emerald-800 text-white rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-800/80 border border-blue-700 text-xs font-bold text-blue-200 mb-2">
            <CloudSun className="w-3.5 h-3.5" />
            <span>Open-Meteo High-Resolution Meteorological Feeds</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Climate & Weather Intelligence
          </h1>
          <p className="text-blue-100 text-xs sm:text-sm mt-1 max-w-xl">
            Live precipitation forecasts, 7-day agrarian weather modeling, monsoonal flash-flood advisories, and optimal harvesting windows.
          </p>
        </div>

        {/* District Switcher */}
        <div className="bg-white/10 backdrop-blur-md p-3 rounded-2xl border border-white/20">
          <label className="block text-[10px] uppercase font-bold text-blue-200 mb-1">
            Target Agricultural District
          </label>
          <select
            value={districtId}
            onChange={(e) => setDistrictId(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-900 text-white font-semibold text-xs border border-white/20 focus:ring-2 focus:ring-emerald-400"
          >
            {SRI_LANKA_DISTRICTS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} ({d.climateZone})
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="h-64 flex flex-col items-center justify-center bg-white rounded-3xl border border-slate-200">
          <div className="w-8 h-8 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin mb-3" />
          <span className="text-xs font-semibold text-slate-500">
            Querying Meteorological Coordinates for {currentDistrict.name}...
          </span>
        </div>
      ) : weatherData ? (
        <div className="space-y-8">
          {/* Current Conditions Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Left Temperature Display */}
              <div className="lg:col-span-4 flex items-center gap-5 border-b lg:border-b-0 lg:border-r border-slate-100 pb-6 lg:pb-0 lg:pr-6">
                <div className="w-20 h-20 rounded-3xl bg-emerald-50 text-emerald-800 flex items-center justify-center">
                  <CloudSun className="w-12 h-12 text-emerald-700" />
                </div>
                <div>
                  <div className="text-4xl sm:text-5xl font-black text-slate-900">
                    {weatherData.current.tempC}°C
                  </div>
                  <div className="font-bold text-xs text-slate-700 mt-1">
                    {weatherData.current.condition}
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Feels like {weatherData.current.feelsLikeC}°C • Updated {weatherData.lastUpdated}
                  </p>
                </div>
              </div>

              {/* Right Key Metrics */}
              <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
                  <div className="flex items-center gap-2 text-slate-500 text-xs mb-1">
                    <Droplets className="w-4 h-4 text-blue-600" />
                    <span>Relative Humidity</span>
                  </div>
                  <div className="text-xl font-black text-slate-900">
                    {weatherData.current.humidityPct}%
                  </div>
                  <span className="text-[10px] text-slate-400">Atmospheric vapor</span>
                </div>

                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
                  <div className="flex items-center gap-2 text-slate-500 text-xs mb-1">
                    <CloudRain className="w-4 h-4 text-emerald-600" />
                    <span>Past 24h Rain</span>
                  </div>
                  <div className="text-xl font-black text-slate-900">
                    {weatherData.current.rainfallPast24hMm} mm
                  </div>
                  <span className="text-[10px] text-slate-400">Measured gauge</span>
                </div>

                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
                  <div className="flex items-center gap-2 text-slate-500 text-xs mb-1">
                    <Wind className="w-4 h-4 text-teal-600" />
                    <span>Wind Velocity</span>
                  </div>
                  <div className="text-xl font-black text-slate-900">
                    {weatherData.current.windSpeedKmh} km/h
                  </div>
                  <span className="text-[10px] text-slate-400">Gentle breeze</span>
                </div>
              </div>
            </div>
          </div>

          {/* Climate & Risk Advisories Banner */}
          <div className="space-y-3">
            {weatherData.climateAlerts.map((alert, i) => (
              <div
                key={i}
                className={`p-5 rounded-3xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  alert.severity === "High"
                    ? "bg-red-50 border-red-200 text-red-950"
                    : alert.severity === "Moderate"
                    ? "bg-amber-50 border-amber-200 text-amber-950"
                    : "bg-emerald-50 border-emerald-200 text-emerald-950"
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    <span className="font-extrabold text-sm">{alert.title}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-white/80 shadow-2xs">
                      {alert.severity} Severity
                    </span>
                  </div>
                  <p className="text-xs opacity-90">{alert.description}</p>
                  <p className="text-xs font-semibold pt-1">
                    Action: <strong>{alert.recommendedAction}</strong>
                  </p>
                </div>
                <div className="text-[10px] opacity-75 shrink-0 sm:text-right">
                  Source: {alert.source}
                </div>
              </div>
            ))}
          </div>

          {/* 7-Day Agronomic Forecast Grid */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-4">
            <div>
              <h3 className="font-extrabold text-base text-slate-900">
                7-Day Agricultural Forecast Matrix ({currentDistrict.name})
              </h3>
              <p className="text-xs text-slate-500">
                Helps schedule fertilizer broadcasting, foliar sprays, irrigation intervals, and harvesting
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
              {weatherData.forecast7Days.map((day, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-slate-50 hover:bg-emerald-50/50 border border-slate-200 text-center space-y-2 transition-colors"
                >
                  <div className="text-xs font-extrabold text-slate-800">{day.dayName}</div>
                  <div className="text-[10px] text-slate-400">{day.date.slice(5)}</div>
                  <CloudSun className="w-8 h-8 text-emerald-600 mx-auto" />
                  <div className="text-xs font-bold text-slate-900">
                    {day.tempMaxC}° / {day.tempMinC}°
                  </div>
                  <div className="pt-2 border-t border-slate-200/80 text-[10px] space-y-0.5">
                    <div className="text-blue-700 font-semibold">{day.rainfallMm} mm rain</div>
                    <div className="text-slate-400">{day.precipitationProbability}% prob</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Harvesting & Cultivation Directives */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-2">
              <h4 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-emerald-700" />
                <span>Field Harvesting Advisory</span>
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                {weatherData.harvestingAdvisory}
              </p>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-2">
              <h4 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-700" />
                <span>Soil Aeration & Spore Risk Directive</span>
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                {weatherData.cultivationAdvice}
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
