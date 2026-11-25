import "server-only";
import { referenceRepo } from "@/lib/server/repositories";

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export async function estimateTransportFromDB(params: {
  origin: string;
  destination: string;
  weightMT: number;
}) {
  const [district, market] = await Promise.all([
    referenceRepo.getDistrictById(params.origin),
    referenceRepo.resolveMarket(params.destination),
  ]);

  if (!district || !market) {
    return null;
  }

  const [mLng, mLat] = market.coordinates.coordinates;
  const straightKm = haversineKm(
    district.coordinates.lat,
    district.coordinates.lng,
    mLat,
    mLng
  );
  // Road winding multiplier over straight-line distance in Sri Lanka terrain
  const distanceKm = Math.max(15, Math.round(straightKm * 1.28));
  const ratePerKmPerMT = market.transportRatePerKmPerMT || 180;
  const estimatedCostLKR = Math.max(
    2500,
    Math.round(distanceKm * ratePerKmPerMT * params.weightMT)
  );
  const costPerKgLKR =
    Math.round((estimatedCostLKR / (params.weightMT * 1000)) * 100) / 100;

  return {
    originDistrict: district.name,
    destinationMarket: market.name,
    destinationMarketCode: market.code,
    distanceKm,
    estimatedCostLKR,
    costPerKgLKR,
    recommendedCenter: market.name,
    source: "DB district & market coordinates (estimated road factor 1.28x)",
  };
}
