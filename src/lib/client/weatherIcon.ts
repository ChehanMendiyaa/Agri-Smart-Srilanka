import {
  Sun,
  Cloud,
  CloudSun,
  CloudRain,
  CloudFog,
  CloudLightning,
  type LucideIcon,
} from "lucide-react";

/** Maps a WMO weather code (as returned by Open-Meteo) to a lucide icon. */
export function weatherIcon(code: number | undefined | null): LucideIcon {
  if (code === undefined || code === null) return CloudSun;
  if (code <= 1) return Sun;
  if (code <= 3) return CloudSun;
  if (code <= 48) return CloudFog;
  if (code >= 95) return CloudLightning;
  if (code >= 51) return CloudRain;
  return Cloud;
}

/** Tailwind text colour for a WMO weather code: blue for wet weather, amber otherwise. */
export function weatherIconColor(code: number | undefined | null): string {
  if (code === undefined || code === null) return "text-amber-500";
  if (code >= 51) return "text-sky-500";
  if (code >= 45) return "text-slate-400";
  return "text-amber-500";
}
