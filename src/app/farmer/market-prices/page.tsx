"use client";

import React, { useState } from "react";
import { DEMO_MARKET_PRICES, calculateEstimatedTransportCost } from "@/lib/data/demoMarketPrices";
import { Truck, ArrowUpRight, ArrowDownRight, Minus } from "lucide-react";
import { formatCurrencyLKR } from "@/lib/utils";

const MARKETS = [
  { label: "All Centres", value: "ALL" },
  { label: "Dambulla", value: "Dambulla Dedicated Economic Centre" },
  { label: "Pettah", value: "Pettah Wholesale Market" },
  { label: "Keppetipola", value: "Keppetipola Economic Centre" },
  { label: "Thambuththegama", value: "Thambuththegama Market" },
];

export default function MarketPricesPage() {
  const [selectedMarket, setSelectedMarket] = useState<string>("ALL");
  const [originDistrict, setOriginDistrict] = useState("Nuwara Eliya");
  const [destinationMarket, setDestinationMarket] = useState("Dambulla Dedicated Economic Centre");
  const [cargoWeightMT, setCargoWeightMT] = useState(2.5);

  const filteredPrices = DEMO_MARKET_PRICES.filter((p) =>
    selectedMarket === "ALL" ? true : p.marketName === selectedMarket
  );

  const transportCalc = calculateEstimatedTransportCost(
    originDistrict,
    destinationMarket,
    cargoWeightMT
  );

  return (
    <div className="space-y-6">
      <div className="card border-l-4 border-l-emerald-600 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Market Price Intelligence
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Explore the market comparison interface. No live or verified market price feed is connected.
          </p>
        </div>
        <span className="badge bg-emerald-50 text-emerald-700 self-start sm:self-center">
          {filteredPrices.length} Commodities
        </span>
      </div>

      <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
        <strong>DEMO DATA — NOT MARKET QUOTES.</strong> Every displayed price, trend, volume and transport estimate is illustrative. Source feeds and observation timestamps are not connected; do not use these values for buying or selling decisions.
      </div>

      {/* Market Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {MARKETS.map((m) => (
          <button
            key={m.value}
            type="button"
            onClick={() => setSelectedMarket(m.value)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              selectedMarket === m.value
                ? "bg-emerald-600 text-white border-emerald-600"
                : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Prices Table (Desktop) + Cards (Mobile) */}
      <div className="card p-0 overflow-hidden">
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
              <tr>
                <th className="py-3 px-4 font-medium">Commodity</th>
                <th className="py-3 px-4 font-medium">Market</th>
                <th className="py-3 px-4 font-medium">Farmgate</th>
                <th className="py-3 px-4 font-medium">Wholesale</th>
                <th className="py-3 px-4 font-medium">Retail</th>
                <th className="py-3 px-4 font-medium">Trend</th>
                <th className="py-3 px-4 font-medium text-right">Volume</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPrices.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50/60">
                  <td className="py-3 px-4">
                    <div className="font-medium text-slate-900">{row.cropName}</div>
                    <div className="text-2xs text-slate-400">{row.sinhalaName}</div>
                  </td>
                  <td className="py-3 px-4 text-slate-600">{row.marketName}</td>
                  <td className="py-3 px-4 font-medium text-emerald-700">Rs. {row.farmgatePriceLKR}</td>
                  <td className="py-3 px-4 font-semibold text-slate-900">Rs. {row.wholesalePriceLKR}</td>
                  <td className="py-3 px-4 text-slate-500">Rs. {row.retailPriceLKR}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`badge ${
                        row.trend === "Up"
                          ? "bg-emerald-50 text-emerald-700"
                          : row.trend === "Down"
                          ? "bg-red-50 text-red-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {row.trend === "Up" && <ArrowUpRight className="w-3 h-3" />}
                      {row.trend === "Down" && <ArrowDownRight className="w-3 h-3" />}
                      {row.trend === "Stable" && <Minus className="w-3 h-3" />}
                      <span>
                        {row.priceChangeDailyPct > 0
                          ? `+${row.priceChangeDailyPct}%`
                          : `${row.priceChangeDailyPct}%`}
                      </span>
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-medium text-slate-700">
                    {row.volumeTradedMT} MT
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden divide-y divide-slate-100">
          {filteredPrices.map((row) => (
            <div key={row.id} className="p-4 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-semibold text-sm text-slate-900">{row.cropName}</div>
                  <div className="text-xs text-slate-500">{row.marketName}</div>
                </div>
                <span
                  className={`badge ${
                    row.trend === "Up"
                      ? "bg-emerald-50 text-emerald-700"
                      : row.trend === "Down"
                      ? "bg-red-50 text-red-700"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {row.priceChangeDailyPct > 0
                    ? `+${row.priceChangeDailyPct}%`
                    : `${row.priceChangeDailyPct}%`}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-2 text-xs">
                <div>
                  <span className="text-slate-400 block">Farmgate</span>
                  <span className="font-medium text-emerald-700">Rs. {row.farmgatePriceLKR}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Wholesale</span>
                  <span className="font-semibold text-slate-900">Rs. {row.wholesalePriceLKR}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Retail</span>
                  <span className="font-medium text-slate-600">Rs. {row.retailPriceLKR}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Transport Cost Estimator */}
      <div className="card space-y-5">
        <div className="flex items-center gap-2.5">
          <Truck className="w-5 h-5 text-blue-600" />
          <div>
            <h2 className="font-semibold text-base text-slate-900">Transport Cost Estimator</h2>
            <p className="text-xs text-slate-500">Illustrative estimate only; verify route, distance and transporter quotes directly</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="label">Origin District</label>
            <select
              value={originDistrict}
              onChange={(e) => setOriginDistrict(e.target.value)}
              className="select"
            >
              <option value="Nuwara Eliya">Nuwara Eliya</option>
              <option value="Anuradhapura">Anuradhapura</option>
              <option value="Polonnaruwa">Polonnaruwa</option>
              <option value="Badulla">Badulla</option>
              <option value="Hambantota">Hambantota</option>
              <option value="Jaffna">Jaffna</option>
            </select>
          </div>

          <div>
            <label className="label">Target Market</label>
            <select
              value={destinationMarket}
              onChange={(e) => setDestinationMarket(e.target.value)}
              className="select"
            >
              <option value="Dambulla Dedicated Economic Centre">Dambulla DEC</option>
              <option value="Keppetipola Economic Centre">Keppetipola DEC</option>
              <option value="Pettah Wholesale Market">Pettah Wholesale</option>
              <option value="Kandy Wholesale Market">Kandy Market</option>
              <option value="Thambuththegama Market">Thambuththegama DEC</option>
            </select>
          </div>

          <div>
            <label className="label">Cargo Weight (MT)</label>
            <input
              type="number"
              step="0.5"
              value={cargoWeightMT}
              onChange={(e) => setCargoWeightMT(parseFloat(e.target.value) || 1)}
              className="input"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-lg bg-slate-50 border border-slate-200/70 text-xs">
          <div>
            <span className="text-slate-500 block">Distance</span>
            <span className="font-semibold text-base text-slate-900">{transportCalc.distanceKm} km</span>
          </div>
          <div>
            <span className="text-slate-500 block">Estimated Haulage</span>
            <span className="font-semibold text-base text-emerald-700">
              {formatCurrencyLKR(transportCalc.estimatedCostLKR)}
            </span>
          </div>
          <div>
            <span className="text-slate-500 block">Cost / kg</span>
            <span className="font-semibold text-base text-slate-900">
              Rs. {transportCalc.costPerKgLKR}
            </span>
          </div>
          <div>
            <span className="text-slate-500 block">Recommended Hub</span>
            <span className="font-medium text-sm text-blue-600 line-clamp-1">
              {transportCalc.recommendedCenter}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
