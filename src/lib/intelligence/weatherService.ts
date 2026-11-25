import { getDistrictById } from "../data/sriLankaDistricts";

export interface WeatherDay {
  date: string;
  dayName: string;
  tempMaxC: number;
  tempMinC: number;
  rainfallMm: number;
  precipitationProbability: number;
  humidityPct: number;
  windSpeedKmh: number;
  condition: string;
  icon: string;
}

export interface ClimateAlert {
  type: "Heavy Rain Advisory" | "Dry Spell Advisory" | "Favourable Conditions";
  severity: "High" | "Moderate" | "Low";
  title: string;
  description: string;
  recommendedAction: string;
  source: string;
  affectedCrops: string[];
}

export interface DistrictWeatherReport {
  dataStatus: "LIVE" | "UNAVAILABLE";
  dataSource: string;
  districtName: string;
  latitude: number;
  longitude: number;
  current: {
    tempC: number | null;
    feelsLikeC: number | null;
    humidityPct: number | null;
    windSpeedKmh: number | null;
    rainfallPast24hMm: number | null;
    condition: string;
    icon: string;
  };
  forecast7Days: WeatherDay[];
  climateAlerts: ClimateAlert[];
  harvestingAdvisory: string;
  cultivationAdvice: string;
  lastUpdated: string;
}

export async function getDistrictWeather(districtId: string): Promise<DistrictWeatherReport> {
  const district = getDistrictById(districtId);
  if (!district) throw new Error("Unknown Sri Lankan district.");

  const { lat, lng } = district.coordinates;

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max&timezone=Asia%2FColombo`;

    const res = await fetch(url, { next: { revalidate: 1800 } });
    if (!res.ok) throw new Error("Weather API non-200");

    const data = await res.json();

    const weatherCodeMap: Record<number, { condition: string; icon: string }> = {
      0: { condition: "Clear Sky", icon: "sun" },
      1: { condition: "Mainly Clear", icon: "sun-cloud" },
      2: { condition: "Partly Cloudy", icon: "cloud" },
      3: { condition: "Overcast", icon: "cloud-fog" },
      51: { condition: "Light Drizzle", icon: "cloud-drizzle" },
      61: { condition: "Slight Rain", icon: "cloud-rain" },
      63: { condition: "Moderate Rain", icon: "cloud-rain" },
      65: { condition: "Heavy Rain", icon: "cloud-rain" },
      80: { condition: "Rain Showers", icon: "cloud-rain" },
      95: { condition: "Thunderstorm", icon: "cloud-lightning" },
    };

    const currentCode = data.current.weather_code ?? 0;
    const currentMeta = weatherCodeMap[currentCode] || { condition: "Partly Cloudy", icon: "cloud" };

    const days: WeatherDay[] = [];
    const dailyTimes: string[] = data.daily.time || [];

    for (let i = 0; i < Math.min(dailyTimes.length, 7); i++) {
      const dStr = dailyTimes[i];
      const d = new Date(dStr);
      const code = data.daily.weather_code[i] ?? 0;
      const meta = weatherCodeMap[code] || { condition: "Partly Cloudy", icon: "cloud" };

      days.push({
        date: dStr,
        dayName: i === 0 ? "Today" : d.toLocaleDateString("en-US", { weekday: "short" }),
        tempMaxC: Math.round(data.daily.temperature_2m_max[i] ?? 28),
        tempMinC: Math.round(data.daily.temperature_2m_min[i] ?? 20),
        rainfallMm: Math.round((data.daily.precipitation_sum[i] ?? 0) * 10) / 10,
        precipitationProbability: data.daily.precipitation_probability_max[i] ?? 30,
        humidityPct: Math.round(data.current.relative_humidity_2m ?? 75),
        windSpeedKmh: Math.round(data.daily.wind_speed_10m_max[i] ?? 12),
        condition: meta.condition,
        icon: meta.icon,
      });
    }

    // Determine climate alerts based on rainfall
    const totalWeeklyRain = days.reduce((acc, d) => acc + d.rainfallMm, 0);
    const alerts: ClimateAlert[] = [];

    if (totalWeeklyRain > 120) {
      alerts.push({
        type: "Heavy Rain Advisory",
        severity: "High",
        title: "High rainfall forecast — check official advisories",
        description: `Open-Meteo forecast totals ${totalWeeklyRain.toFixed(1)} mm over seven days. This is not a flood-risk assessment.`,
        recommendedAction: "Follow official government warnings and instructions; confirm field decisions with a local agricultural officer.",
        source: "Open-Meteo forecast; not an official warning",
        affectedCrops: [],
      });
    } else if (totalWeeklyRain < 5 && district.climateZone === "Dry Zone") {
      alerts.push({
        type: "Dry Spell Advisory",
        severity: "Moderate",
        title: "Low rainfall forecast — check local water advice",
        description: `Open-Meteo forecast totals ${totalWeeklyRain.toFixed(1)} mm over seven days. This is not a drought-risk assessment.`,
        recommendedAction: "Check official irrigation and water allocation notices before changing cultivation plans.",
        source: "Open-Meteo forecast; not an official warning",
        affectedCrops: [],
      });
    } else {
      alerts.push({
        type: "Favourable Conditions",
        severity: "Low",
        title: "Weather outlook",
        description: "A general forecast summary is available. This service does not determine crop suitability or issue official alerts.",
        recommendedAction: "Use current official warnings and local agricultural guidance for farm decisions.",
        source: "Open-Meteo forecast; not an official warning",
        affectedCrops: [],
      });
    }

    return {
      dataStatus: "LIVE",
      dataSource: "Open-Meteo",
      districtName: district.name,
      latitude: lat,
      longitude: lng,
      current: {
        tempC: Math.round(data.current.temperature_2m ?? 24),
        feelsLikeC: Math.round(data.current.apparent_temperature ?? 24),
        humidityPct: Math.round(data.current.relative_humidity_2m ?? 78),
        windSpeedKmh: Math.round(data.current.wind_speed_10m ?? 14),
        rainfallPast24hMm: Math.round((data.current.precipitation ?? 0) * 10) / 10,
        condition: currentMeta.condition,
        icon: currentMeta.icon,
      },
      forecast7Days: days,
      climateAlerts: alerts,
      harvestingAdvisory: "This forecast does not determine harvest readiness. Follow local agricultural guidance and official weather warnings.",
      cultivationAdvice: "This forecast does not assess crop suitability. Confirm planting and field decisions with an agricultural officer.",
      lastUpdated: new Date().toISOString(),
    };
  } catch (err) {
    // Graceful offline fallback
    return getOfflineWeatherFallback(district.name, lat, lng);
  }
}

function getOfflineWeatherFallback(name: string, lat: number, lng: number): DistrictWeatherReport {
  return {
    dataStatus: "UNAVAILABLE",
    dataSource: "No current weather feed",
    districtName: name,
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
    harvestingAdvisory: "Live weather is unavailable. Follow official government warnings and instructions.",
    cultivationAdvice: "No weather-based cultivation advice is available without a current forecast.",
    lastUpdated: "Unavailable",
  };
}
