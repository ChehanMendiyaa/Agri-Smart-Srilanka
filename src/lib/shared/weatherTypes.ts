export interface WeatherDay {
  date: string;
  dayName: string;
  tempMaxC: number;
  tempMinC: number;
  rainfallMm: number;
  precipitationProbability: number;
  humidityPct: number;
  windSpeedKmh: number;
  weatherCode: number;
  condition: string;
  icon: string;
}

export interface ClimateAlert {
  type: "Heavy Rain Advisory" | "Dry Spell Advisory" | "Heat Advisory" | "Favourable Conditions";
  severity: "High" | "Moderate" | "Low";
  title: string;
  description: string;
  recommendedAction: string;
  source: string;
  affectedCrops: string[];
}

export interface DistrictWeatherReport {
  dataStatus: "LIVE" | "OFFLINE_ESTIMATE" | "UNAVAILABLE";
  dataSource: string;
  cached?: boolean;
  cacheAgeMinutes?: number;
  districtId: string;
  districtName: string;
  latitude: number;
  longitude: number;
  current: {
    tempC: number | null;
    feelsLikeC: number | null;
    humidityPct: number | null;
    windSpeedKmh: number | null;
    rainfallPast24hMm: number | null;
    weatherCode?: number;
    condition: string;
    icon: string;
  };
  forecast7Days: WeatherDay[];
  climateAlerts: ClimateAlert[];
  harvestingAdvisory: string;
  cultivationAdvice: string;
  lastUpdated: string;
  climatology?: {
    month: number;
    meanTempC: number;
    meanHumidityPct: number;
    meanRainfallMm: number;
    rainyDaysPerMonth: number;
    tempAnomalyC: number | null;
    yearsCovered: number;
    periodLabel: string;
    source: string;
  } | null;
}
