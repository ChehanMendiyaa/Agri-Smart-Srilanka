import "server-only";
import { SRI_LANKA_DISTRICTS } from "@/lib/data/sriLankaDistricts";
import { SRI_LANKA_CROPS } from "@/lib/data/sriLankaCrops";
import {
  DEMO_FARMS,
  DEMO_HARVEST_LISTINGS,
  DEMO_BUYER_REQUIREMENTS,
  DEMO_USERS,
} from "@/lib/data/demoFarms";
import { DEMO_MARKET_PRICES } from "@/lib/data/demoMarketPrices";
import { VERIFIED_DISEASE_DATABASE } from "@/lib/data/demoDiseaseKnowledge";

export interface SeedMarketInput {
  id: string;
  code: string;
  name: string;
  districtId: string;
  coordinates: { type: "Point"; coordinates: [number, number] };
  transportRatePerKmPerMT: number;
  active: boolean;
  source: string;
}

export const SEED_MARKETS: SeedMarketInput[] = [
  {
    id: "dambulla",
    code: "DAMBULLA",
    name: "Dambulla Dedicated Economic Centre",
    districtId: "matale",
    coordinates: { type: "Point", coordinates: [80.6514, 7.8731] },
    transportRatePerKmPerMT: 185,
    active: true,
    source: "demo",
  },
  {
    id: "pettah",
    code: "PETTAH",
    name: "Pettah Wholesale Market",
    districtId: "colombo",
    coordinates: { type: "Point", coordinates: [79.851, 6.9367] },
    transportRatePerKmPerMT: 210,
    active: true,
    source: "demo",
  },
  {
    id: "keppetipola",
    code: "KEPPETIPOLA",
    name: "Keppetipola Economic Centre",
    districtId: "badulla",
    coordinates: { type: "Point", coordinates: [80.8768, 6.8975] },
    transportRatePerKmPerMT: 190,
    active: true,
    source: "demo",
  },
  {
    id: "kandy",
    code: "KANDY",
    name: "Kandy Wholesale Market",
    districtId: "kandy",
    coordinates: { type: "Point", coordinates: [80.6337, 7.2906] },
    transportRatePerKmPerMT: 185,
    active: true,
    source: "demo",
  },
  {
    id: "meegoda",
    code: "MEEGODA",
    name: "Meegoda Economic Centre",
    districtId: "colombo",
    coordinates: { type: "Point", coordinates: [80.0628, 6.8439] },
    transportRatePerKmPerMT: 195,
    active: true,
    source: "demo",
  },
  {
    id: "thambuththegama",
    code: "THAMBUTHTHEGAMA",
    name: "Thambuththegama Market",
    districtId: "anuradhapura",
    coordinates: { type: "Point", coordinates: [80.2981, 8.1526] },
    transportRatePerKmPerMT: 180,
    active: true,
    source: "demo",
  },
];

export const CROP_BASELINES: Record<string, { demandMT: number; supplyMT: number }> = {
  "paddy-bg352": { demandMT: 195000, supplyMT: 210000 },
  beans: { demandMT: 14500, supplyMT: 8900 },
  "carrot-nuwaraeliya": { demandMT: 16000, supplyMT: 21500 },
  tomato: { demandMT: 18000, supplyMT: 22000 },
  chilli: { demandMT: 19000, supplyMT: 15200 },
  "big-onion": { demandMT: 24000, supplyMT: 17500 },
  potato: { demandMT: 22000, supplyMT: 19000 },
  cabbage: { demandMT: 15000, supplyMT: 18200 },
  leeks: { demandMT: 9500, supplyMT: 9200 },
  "red-onion": { demandMT: 11000, supplyMT: 9400 },
  maize: { demandMT: 28000, supplyMT: 23000 },
  "green-gram": { demandMT: 7500, supplyMT: 5800 },
  cinnamon: { demandMT: 4200, supplyMT: 4100 },
  pepper: { demandMT: 5400, supplyMT: 5100 },
};

const MARKET_NAME_TO_ID: Record<string, string> = {
  "Dambulla Dedicated Economic Centre": "dambulla",
  "Pettah Wholesale Market": "pettah",
  "Keppetipola Economic Centre": "keppetipola",
  "Kandy Wholesale Market": "kandy",
  "Meegoda Economic Centre": "meegoda",
  "Thambuththegama Market": "thambuththegama",
};

// Extra base rows for Kandy and Meegoda so all 6 markets have price coverage & chart history
const EXTRA_MARKET_BASE_PRICES: {
  marketId: string;
  cropId: string;
  wholesale: number;
  farmgate: number;
  retail: number;
  pct: number;
  trend: "Up" | "Down" | "Stable";
  volumeMT: number;
}[] = [
  { marketId: "kandy", cropId: "beans", wholesale: 410, farmgate: 355, retail: 500, pct: 4.2, trend: "Up", volumeMT: 34 },
  { marketId: "kandy", cropId: "carrot-nuwaraeliya", wholesale: 195, farmgate: 145, retail: 260, pct: -3.5, trend: "Down", volumeMT: 48 },
  { marketId: "kandy", cropId: "tomato", wholesale: 155, farmgate: 115, retail: 215, pct: -5.0, trend: "Down", volumeMT: 39 },
  { marketId: "kandy", cropId: "pepper", wholesale: 2420, farmgate: 2120, retail: 2850, pct: 1.8, trend: "Up", volumeMT: 14 },
  { marketId: "meegoda", cropId: "paddy-bg352", wholesale: 215, farmgate: 118, retail: 238, pct: 0.5, trend: "Stable", volumeMT: 210 },
  { marketId: "meegoda", cropId: "big-onion", wholesale: 395, farmgate: 335, retail: 465, pct: 1.6, trend: "Up", volumeMT: 92 },
  { marketId: "meegoda", cropId: "potato", wholesale: 330, farmgate: 275, retail: 405, pct: 2.0, trend: "Up", volumeMT: 76 },
  { marketId: "meegoda", cropId: "red-onion", wholesale: 430, farmgate: 375, retail: 510, pct: 2.8, trend: "Up", volumeMT: 44 },
];

const HISTORY_DATES = [
  "2026-11-19T00:00:00.000Z",
  "2026-11-20T00:00:00.000Z",
  "2026-11-21T00:00:00.000Z",
  "2026-11-22T00:00:00.000Z",
  "2026-11-23T00:00:00.000Z",
  "2026-11-24T00:00:00.000Z",
  "2026-11-25T00:00:00.000Z",
];

export interface SeedPriceRow {
  marketId: string;
  cropId: string;
  date: Date;
  farmgate: number;
  wholesale: number;
  retail: number;
  priceChangeDailyPct: number;
  trend: "Up" | "Down" | "Stable";
  volumeTradedMT: number;
  source: string;
  asOf: Date;
}

export function buildSeedMarketPrices(): SeedPriceRow[] {
  const baseRows = [
    ...DEMO_MARKET_PRICES.map((p) => ({
      marketId: MARKET_NAME_TO_ID[p.marketName] || "dambulla",
      cropId: p.cropId,
      wholesale: p.wholesalePriceLKR,
      farmgate: p.farmgatePriceLKR,
      retail: p.retailPriceLKR,
      pct: p.priceChangeDailyPct,
      trend: p.trend,
      volumeMT: p.volumeTradedMT,
    })),
    ...EXTRA_MARKET_BASE_PRICES,
  ];

  const asOf = new Date("2026-11-25T08:00:00.000Z");
  const rows: SeedPriceRow[] = [];

  for (const base of baseRows) {
    HISTORY_DATES.forEach((isoDate, dayIndex) => {
      const daysAgo = HISTORY_DATES.length - 1 - dayIndex;
      const dailyDrift = base.trend === "Up" ? -0.012 : base.trend === "Down" ? 0.015 : 0.003;
      const factor = 1 + daysAgo * dailyDrift;
      rows.push({
        marketId: base.marketId,
        cropId: base.cropId,
        date: new Date(isoDate),
        farmgate: Math.max(10, Math.round(base.farmgate * factor)),
        wholesale: Math.max(15, Math.round(base.wholesale * factor)),
        retail: Math.max(20, Math.round(base.retail * factor)),
        priceChangeDailyPct: base.pct,
        trend: base.trend,
        volumeTradedMT: Math.max(5, Math.round(base.volumeMT * (1 + (dayIndex % 3 - 1) * 0.04))),
        source: "demo",
        asOf,
      });
    });
  }

  return rows;
}

export {
  SRI_LANKA_DISTRICTS,
  SRI_LANKA_CROPS,
  DEMO_FARMS,
  DEMO_HARVEST_LISTINGS,
  DEMO_BUYER_REQUIREMENTS,
  DEMO_USERS,
  VERIFIED_DISEASE_DATABASE,
};
