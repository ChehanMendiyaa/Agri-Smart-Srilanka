export interface MarketPriceRecord {
  id: string;
  cropId: string;
  cropName: string;
  sinhalaName: string;
  marketName: "Dambulla Dedicated Economic Centre" | "Pettah Wholesale Market" | "Keppetipola Economic Centre" | "Kandy Wholesale Market" | "Meegoda Economic Centre" | "Thambuththegama Market";
  wholesalePriceLKR: number; // per kg
  farmgatePriceLKR: number;  // per kg
  retailPriceLKR: number;    // per kg
  priceChangeDailyPct: number;
  trend: "Up" | "Down" | "Stable";
  volumeTradedMT: number;
  reportedDate: string;
  dataSource: string;
  transportEstimatePerKmPerMT: number; // e.g. Rs 180 per km per MT
}

export const DEMO_MARKET_PRICES: MarketPriceRecord[] = [
  // Dambulla
  {
    id: "mp-1",
    cropId: "carrot-nuwaraeliya",
    cropName: "Carrot",
    sinhalaName: "කැරට්",
    marketName: "Dambulla Dedicated Economic Centre",
    wholesalePriceLKR: 180,
    farmgatePriceLKR: 140,
    retailPriceLKR: 240,
    priceChangeDailyPct: -5.2,
    trend: "Down",
    volumeTradedMT: 85,
    reportedDate: "Demo fixture (no observation date)",
    dataSource: "Illustrative demo values; no external feed connected",
    transportEstimatePerKmPerMT: 185,
  },
  {
    id: "mp-2",
    cropId: "beans",
    cropName: "Beans (Green)",
    sinhalaName: "බෝංචි",
    marketName: "Dambulla Dedicated Economic Centre",
    wholesalePriceLKR: 420,
    farmgatePriceLKR: 360,
    retailPriceLKR: 520,
    priceChangeDailyPct: +6.5,
    trend: "Up",
    volumeTradedMT: 42,
    reportedDate: "Demo fixture (no observation date)",
    dataSource: "Illustrative demo values; no external feed connected",
    transportEstimatePerKmPerMT: 185,
  },
  {
    id: "mp-3",
    cropId: "chilli",
    cropName: "Green Chilli",
    sinhalaName: "අමු මිරිස්",
    marketName: "Dambulla Dedicated Economic Centre",
    wholesalePriceLKR: 650,
    farmgatePriceLKR: 580,
    retailPriceLKR: 800,
    priceChangeDailyPct: +3.1,
    trend: "Up",
    volumeTradedMT: 38,
    reportedDate: "Demo fixture (no observation date)",
    dataSource: "Illustrative demo values; no external feed connected",
    transportEstimatePerKmPerMT: 185,
  },
  {
    id: "mp-4",
    cropId: "big-onion",
    cropName: "Big Onion",
    sinhalaName: "ලොකු ළූණු",
    marketName: "Dambulla Dedicated Economic Centre",
    wholesalePriceLKR: 380,
    farmgatePriceLKR: 330,
    retailPriceLKR: 450,
    priceChangeDailyPct: +1.0,
    trend: "Stable",
    volumeTradedMT: 120,
    reportedDate: "Demo fixture (no observation date)",
    dataSource: "Illustrative demo values; no external feed connected",
    transportEstimatePerKmPerMT: 185,
  },
  {
    id: "mp-5",
    cropId: "tomato",
    cropName: "Tomato",
    sinhalaName: "තක්කාලි",
    marketName: "Dambulla Dedicated Economic Centre",
    wholesalePriceLKR: 140,
    farmgatePriceLKR: 110,
    retailPriceLKR: 200,
    priceChangeDailyPct: -8.0,
    trend: "Down",
    volumeTradedMT: 95,
    reportedDate: "Demo fixture (no observation date)",
    dataSource: "Illustrative demo values; no external feed connected",
    transportEstimatePerKmPerMT: 185,
  },

  // Pettah Wholesale Market
  {
    id: "mp-6",
    cropId: "paddy-bg352",
    cropName: "Paddy (Rice / Samba)",
    sinhalaName: "සම්බා සහල්",
    marketName: "Pettah Wholesale Market",
    wholesalePriceLKR: 220,
    farmgatePriceLKR: 120,
    retailPriceLKR: 240,
    priceChangeDailyPct: 0.0,
    trend: "Stable",
    volumeTradedMT: 340,
    reportedDate: "Demo fixture (no observation date)",
    dataSource: "Illustrative demo values; no external feed connected",
    transportEstimatePerKmPerMT: 210,
  },
  {
    id: "mp-7",
    cropId: "potato",
    cropName: "Potato (Local Nuwara Eliya)",
    sinhalaName: "දේශීය අර්තාපල්",
    marketName: "Pettah Wholesale Market",
    wholesalePriceLKR: 340,
    farmgatePriceLKR: 280,
    retailPriceLKR: 420,
    priceChangeDailyPct: +2.5,
    trend: "Up",
    volumeTradedMT: 110,
    reportedDate: "Demo fixture (no observation date)",
    dataSource: "Illustrative demo values; no external feed connected",
    transportEstimatePerKmPerMT: 210,
  },

  // Keppetipola Economic Centre
  {
    id: "mp-8",
    cropId: "cabbage",
    cropName: "Cabbage",
    sinhalaName: "ගෝවා",
    marketName: "Keppetipola Economic Centre",
    wholesalePriceLKR: 105,
    farmgatePriceLKR: 80,
    retailPriceLKR: 160,
    priceChangeDailyPct: -4.5,
    trend: "Down",
    volumeTradedMT: 65,
    reportedDate: "Demo fixture (no observation date)",
    dataSource: "Illustrative demo values; no external feed connected",
    transportEstimatePerKmPerMT: 190,
  },
  {
    id: "mp-9",
    cropId: "leeks",
    cropName: "Leeks",
    sinhalaName: "ලීක්ස්",
    marketName: "Keppetipola Economic Centre",
    wholesalePriceLKR: 210,
    farmgatePriceLKR: 175,
    retailPriceLKR: 290,
    priceChangeDailyPct: +1.5,
    trend: "Stable",
    volumeTradedMT: 50,
    reportedDate: "Demo fixture (no observation date)",
    dataSource: "Illustrative demo values; no external feed connected",
    transportEstimatePerKmPerMT: 190,
  },

  // Thambuththegama Market
  {
    id: "mp-10",
    cropId: "green-gram",
    cropName: "Green Gram",
    sinhalaName: "මුං ඇට",
    marketName: "Thambuththegama Market",
    wholesalePriceLKR: 470,
    farmgatePriceLKR: 415,
    retailPriceLKR: 540,
    priceChangeDailyPct: +0.5,
    trend: "Stable",
    volumeTradedMT: 28,
    reportedDate: "Demo fixture (no observation date)",
    dataSource: "Illustrative demo values; no external feed connected",
    transportEstimatePerKmPerMT: 180,
  },
  {
    id: "mp-11",
    cropId: "maize",
    cropName: "Maize (Corn)",
    sinhalaName: "ඉරිඟු",
    marketName: "Thambuththegama Market",
    wholesalePriceLKR: 165,
    farmgatePriceLKR: 145,
    retailPriceLKR: 210,
    priceChangeDailyPct: +1.8,
    trend: "Up",
    volumeTradedMT: 190,
    reportedDate: "Demo fixture (no observation date)",
    dataSource: "Illustrative demo values; no external feed connected",
    transportEstimatePerKmPerMT: 180,
  },
];

export function calculateEstimatedTransportCost(
  originDistrict: string,
  destinationMarket: string,
  weightMT: number
): {
  distanceKm: number;
  estimatedCostLKR: number;
  costPerKgLKR: number;
  recommendedCenter: string;
} {
  // Approximate distance matrix between main agricultural hubs and economic centers
  const distanceMatrix: Record<string, Record<string, number>> = {
    "Nuwara Eliya": {
      "Dambulla Dedicated Economic Centre": 135,
      "Keppetipola Economic Centre": 32,
      "Pettah Wholesale Market": 170,
      "Kandy Wholesale Market": 78,
    },
    Anuradhapura: {
      "Dambulla Dedicated Economic Centre": 65,
      "Thambuththegama Market": 30,
      "Pettah Wholesale Market": 205,
    },
    Polonnaruwa: {
      "Dambulla Dedicated Economic Centre": 85,
      "Pettah Wholesale Market": 215,
      "Thambuththegama Market": 110,
    },
    Badulla: {
      "Keppetipola Economic Centre": 28,
      "Dambulla Dedicated Economic Centre": 150,
      "Pettah Wholesale Market": 215,
    },
    Hambantota: {
      "Meegoda Economic Centre": 195,
      "Pettah Wholesale Market": 235,
      "Dambulla Dedicated Economic Centre": 290,
    },
    Jaffna: {
      "Thambuththegama Market": 240,
      "Dambulla Dedicated Economic Centre": 310,
      "Pettah Wholesale Market": 390,
    },
  };

  const origin = distanceMatrix[originDistrict] || distanceMatrix["Nuwara Eliya"];
  const distanceKm = origin[destinationMarket] || 90;
  const ratePerKmPerMT = 180;
  const estimatedCostLKR = Math.round(distanceKm * ratePerKmPerMT * weightMT);
  const costPerKgLKR = Math.round((estimatedCostLKR / (weightMT * 1000)) * 100) / 100;

  // Find closest center
  const entries = Object.entries(origin);
  entries.sort((a, b) => a[1] - b[1]);
  const closest = entries[0]?.[0] || destinationMarket;

  return {
    distanceKm,
    estimatedCostLKR,
    costPerKgLKR,
    recommendedCenter: closest,
  };
}
