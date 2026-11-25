import "server-only";
import { referenceRepo } from "@/lib/server/repositories";
import { pipelineRepo } from "@/lib/server/repositories/pipelineRepo";
import type { ClimateAlert, DistrictWeatherReport, WeatherDay } from "@/lib/shared/weatherTypes";

const CACHE_TTL_MS = 30 * 60 * 1000;

export const WMO_WEATHER_CODE_MAP: Record<number, { condition: string; icon: string }> = {
  0: { condition: "Clear Sky", icon: "sun" },
  1: { condition: "Mainly Clear", icon: "sun-cloud" },
  2: { condition: "Partly Cloudy", icon: "cloud" },
  3: { condition: "Overcast", icon: "cloud" },
  45: { condition: "Fog", icon: "cloud-fog" },
  48: { condition: "Depositing Rime Fog", icon: "cloud-fog" },
  51: { condition: "Light Drizzle", icon: "cloud-drizzle" },
  53: { condition: "Moderate Drizzle", icon: "cloud-drizzle" },
  55: { condition: "Dense Drizzle", icon: "cloud-drizzle" },
  56: { condition: "Light Freezing Drizzle", icon: "cloud-drizzle" },
  57: { condition: "Dense Freezing Drizzle", icon: "cloud-drizzle" },
  61: { condition: "Slight Rain", icon: "cloud-rain" },
  63: { condition: "Moderate Rain", icon: "cloud-rain" },
  65: { condition: "Heavy Rain", icon: "cloud-rain" },
  66: { condition: "Light Freezing Rain", icon: "cloud-rain" },
  67: { condition: "Heavy Freezing Rain", icon: "cloud-rain" },
  71: { condition: "Slight Snow Fall", icon: "cloud-snow" },
  73: { condition: "Moderate Snow Fall", icon: "cloud-snow" },
  75: { condition: "Heavy Snow Fall", icon: "cloud-snow" },
  77: { condition: "Snow Grains", icon: "cloud-snow" },
  80: { condition: "Slight Rain Showers", icon: "cloud-rain" },
  81: { condition: "Moderate Rain Showers", icon: "cloud-rain" },
  82: { condition: "Violent Rain Showers", icon: "cloud-rain" },
  85: { condition: "Slight Snow Showers", icon: "cloud-snow" },
  86: { condition: "Heavy Snow Showers", icon: "cloud-snow" },
  95: { condition: "Thunderstorm", icon: "cloud-lightning" },
  96: { condition: "Thunderstorm with Slight Hail", icon: "cloud-lightning" },
  99: { condition: "Thunderstorm with Heavy Hail", icon: "cloud-lightning" },
};

export function mapWmoCode(code: number | undefined | null): { condition: string; icon: string } {
  if (typeof code !== "number" || !Number.isFinite(code)) {
    return { condition: "Unknown", icon: "cloud" };
  }
  return WMO_WEATHER_CODE_MAP[code] || { condition: `Weather Code ${code}`, icon: "cloud" };
}

export async function getDistrictWeatherCached(districtId: string): Promise<DistrictWeatherReport> {
  const district = await referenceRepo.getDistrictById(districtId);
  if (!district) {
    throw new Error("Unknown Sri Lankan district.");
  }

  const cachedDoc = await referenceRepo.getWeatherCache(district.id);
  const climDoc = await pipelineRepo.getClimatologyForDistrict(district.id).catch(() => null);
  const buildClimatology = (currentTemp: number | null) =>
    climDoc
      ? {
          month: climDoc.month,
          meanTempC: climDoc.meanTempC,
          meanHumidityPct: climDoc.meanHumidityPct,
          meanRainfallMm: climDoc.meanRainfallMm,
          rainyDaysPerMonth: climDoc.rainyDaysPerMonth,
          tempAnomalyC:
            currentTemp !== null ? Math.round((currentTemp - climDoc.meanTempC) * 10) / 10 : null,
          yearsCovered: climDoc.yearsCovered,
          periodLabel: `${climDoc.periodStart.slice(0, 4)}–${climDoc.periodEnd.slice(0, 4)} ERA5`,
          source: "Open-Meteo ERA5 Archive",
        }
      : null;

  const now = Date.now();
  if (cachedDoc && cachedDoc.fetchedAt) {
    const ageMs = now - new Date(cachedDoc.fetchedAt).getTime();
    if (ageMs < CACHE_TTL_MS && cachedDoc.payload) {
      const payloadReport = cachedDoc.payload as unknown as DistrictWeatherReport;
      return {
        ...payloadReport,
        climatology: payloadReport.climatology ?? buildClimatology(payloadReport.current?.tempC ?? null),
        cached: true,
        cacheAgeMinutes: Math.max(0, Math.round(ageMs / 60000)),
      };
    }
  }

  const { lat, lng } = district.coordinates;
  try {
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}` +
      `&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max` +
      `&timezone=Asia%2FColombo`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    const res = await fetch(url, { signal: controller.signal, cache: "no-store" });
    clearTimeout(timer);

    if (!res.ok) throw new Error(`Open-Meteo HTTP ${res.status}`);
    const data = await res.json();

    const currentCode = Number(data?.current?.weather_code ?? 0);
    const currentMeta = mapWmoCode(currentCode);

    const days: WeatherDay[] = [];
    const dailyTimes: string[] = Array.isArray(data?.daily?.time) ? data.daily.time : [];

    for (let i = 0; i < Math.min(dailyTimes.length, 7); i++) {
      const dStr = dailyTimes[i];
      const d = new Date(dStr);
      const code = Number(data.daily.weather_code?.[i] ?? 0);
      const meta = mapWmoCode(code);

      days.push({
        date: dStr,
        dayName: i === 0 ? "Today" : d.toLocaleDateString("en-US", { weekday: "short" }),
        tempMaxC: Math.round(data.daily.temperature_2m_max?.[i] ?? 28),
        tempMinC: Math.round(data.daily.temperature_2m_min?.[i] ?? 20),
        rainfallMm: Math.round((data.daily.precipitation_sum?.[i] ?? 0) * 10) / 10,
        precipitationProbability: Math.round(data.daily.precipitation_probability_max?.[i] ?? 0),
        humidityPct: Math.round(data.current?.relative_humidity_2m ?? 75),
        windSpeedKmh: Math.round(data.daily.wind_speed_10m_max?.[i] ?? 12),
        weatherCode: code,
        condition: meta.condition,
        icon: meta.icon,
      });
    }

    const totalWeeklyRain = days.reduce((acc, d) => acc + d.rainfallMm, 0);
    const maxTemp = days.reduce((max, d) => Math.max(max, d.tempMaxC), -99);
    const alerts: ClimateAlert[] = [];

    if (totalWeeklyRain > 120) {
      alerts.push({
        type: "Heavy Rain Advisory",
        severity: "High",
        title: "Heavy rainfall forecast — check field drainage & official advisories",
        description: `Open-Meteo 7-day forecast totals ${totalWeeklyRain.toFixed(1)} mm for ${district.name}.`,
        recommendedAction:
          "Clear field drainage channels, postpone fertiliser top-dressing before heavy downpours, and follow Sri Lanka Dept. of Meteorology warnings.",
        source: "Open-Meteo forecast",
        affectedCrops: [],
      });
    } else if (totalWeeklyRain < 5 && district.climateZone === "Dry Zone") {
      alerts.push({
        type: "Dry Spell Advisory",
        severity: "Moderate",
        title: "Low rainfall outlook in Dry Zone — check irrigation schedules",
        description: `Open-Meteo 7-day forecast totals ${totalWeeklyRain.toFixed(1)} mm in ${district.name}.`,
        recommendedAction:
          "Inspect tank/well schedules and apply mulching where appropriate to conserve soil moisture.",
        source: "Open-Meteo forecast",
        affectedCrops: [],
      });
    }

    if (maxTemp >= 35) {
      alerts.push({
        type: "Heat Advisory",
        severity: "Moderate",
        title: "High daytime temperature expected",
        description: `Peak temperatures up to ${maxTemp}°C forecast over the next 7 days.`,
        recommendedAction:
          "Irrigate early morning or late evening to reduce evapotranspiration stress.",
        source: "Open-Meteo forecast",
        affectedCrops: [],
      });
    }

    if (alerts.length === 0) {
      alerts.push({
        type: "Favourable Conditions",
        severity: "Low",
        title: "Normal 7-day outlook",
        description: `7-day forecast total rainfall is ${totalWeeklyRain.toFixed(1)} mm with no extreme threshold alerts triggered.`,
        recommendedAction: "Continue standard seasonal field operations and monitor local advisories.",
        source: "Open-Meteo forecast",
        affectedCrops: [],
      });
    }

    const report: DistrictWeatherReport = {
      dataStatus: "LIVE",
      dataSource: "Open-Meteo API",
      cached: false,
      cacheAgeMinutes: 0,
      districtId: district.id,
      districtName: district.name,
      latitude: lat,
      longitude: lng,
      current: {
        tempC: typeof data.current?.temperature_2m === "number" ? Math.round(data.current.temperature_2m) : null,
        feelsLikeC:
          typeof data.current?.apparent_temperature === "number"
            ? Math.round(data.current.apparent_temperature)
            : null,
        humidityPct:
          typeof data.current?.relative_humidity_2m === "number"
            ? Math.round(data.current.relative_humidity_2m)
            : null,
        windSpeedKmh:
          typeof data.current?.wind_speed_10m === "number" ? Math.round(data.current.wind_speed_10m) : null,
        rainfallPast24hMm:
          typeof data.current?.precipitation === "number"
            ? Math.round(data.current.precipitation * 10) / 10
            : null,
        weatherCode: currentCode,
        condition: currentMeta.condition,
        icon: currentMeta.icon,
      },
      forecast7Days: days,
      climateAlerts: alerts,
      harvestingAdvisory:
        totalWeeklyRain > 80
          ? "High rainfall ahead: prioritize drying/covering mature harvests and avoid harvesting perishable roots in waterlogged plots."
          : "Conditions are relatively favourable for scheduled harvest transport; verify morning field moisture before picking.",
      cultivationAdvice:
        "Forecast guidance is advisory only; verify planting and pesticide timing with your local Agrarian Service Centre.",
      lastUpdated: new Date().toISOString(),
      climatology: buildClimatology(
        typeof data.current?.temperature_2m === "number" ? Math.round(data.current.temperature_2m) : null
      ),
    };

    await referenceRepo.upsertWeatherCache(district.id, report as unknown as Record<string, unknown>);
    return report;
  } catch {
    if (cachedDoc?.payload) {
      const ageMinutes = Math.max(1, Math.round((now - new Date(cachedDoc.fetchedAt).getTime()) / 60000));
      return {
        ...(cachedDoc.payload as unknown as DistrictWeatherReport),
        dataStatus: "OFFLINE_ESTIMATE",
        dataSource: "Cached Open-Meteo snapshot (offline fallback)",
        cached: true,
        cacheAgeMinutes: ageMinutes,
      };
    }

    return {
      dataStatus: "UNAVAILABLE",
      dataSource: "Weather feed unavailable",
      cached: false,
      districtId: district.id,
      districtName: district.name,
      latitude: lat,
      longitude: lng,
      current: {
        tempC: null,
        feelsLikeC: null,
        humidityPct: null,
        windSpeedKmh: null,
        rainfallPast24hMm: null,
        condition: "Forecast unavailable",
        icon: "cloud",
      },
      forecast7Days: [],
      climateAlerts: [],
      harvestingAdvisory: "Live weather is unavailable. Follow official Sri Lankan weather warnings.",
      cultivationAdvice: "Weather service is offline; no live weather advice is available.",
      lastUpdated: "Unavailable",
    };
  }
}
