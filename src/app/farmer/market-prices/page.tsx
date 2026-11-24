"use client";

import React, { useState } from "react";
import { DEMO_MARKET_PRICES, calculateEstimatedTransportCost } from "@/lib/data/demoMarketPrices";
import { SRI_LANKA_DISTRICTS } from "@/lib/data/sriLankaDistricts";
import {
  TrendingUp,
  Truck,
  ArrowRight,
  Filter,
  Calendar,
  Building2,
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
} from "lucide-react";
import { formatCurrencyLKR } from "@/lib/utils";

export default function MarketPricesPage() {
  const [selectedMarket, setSelectedMarket] = useState<string>("ALL");
  const [originDistrict, setOriginDistrict] = useState("Nuwara Eliya");
  const [destinationMarket, setDestinationMarket] = useState("Dambulla Dedicated Economic Centre");
  const [cargoWeightMT, setCargoWeightMT] = useState(2.5);

  const filteredPrices = DEMO_MARKET_PRICES.filter((p) => {
    if (selectedMarket === "ALL") return true;
    return p.marketName === selectedMarket;
  });

  const transportCalc = calculateEstimatedTransportCost(
    originDistrict,
    destinationMarket,
    cargoWeightMT
  );

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-emerald-900 to-emerald-800 text-white rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-800/80 border border-emerald-700 text-xs font-bold text-lime-300 mb-2">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Hector Kobbekaduwa Agrarian Research & Training Institute (HARTI) Feeds</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Agricultural Market Price Intelligence
          </h1>
          <p className="text-emerald-100 text-xs sm:text-sm mt-1 max-w-xl">
            Real-time wholesale, farmgate and retail commodity price surveillance across Sri Lanka's prime dedicated economic centres.
          </p>
        </div>

        {/* Filter Center */}
        <div className="bg-white/10 backdrop-blur-md p-3 rounded-2xl border border-white/20">
          <label className="block text-[10px] uppercase font-bold text-emerald-200 mb-1">
            Filter Economic Centre
          </label>
          <select
            value={selectedMarket}
            onChange={(e) => setSelectedMarket(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-900 text-white font-semibold text-xs border border-white/20 focus:ring-2 focus:ring-emerald-400"
          >
            <option value="ALL">All Economic Centres</option>
            <option value="Dambulla Dedicated Economic Centre">Dambulla DEC</option>
            <option value="Pettah Wholesale Market">Pettah Wholesale</option>
            <option value="Keppetipola Economic Centre">Keppetipola DEC</option>
            <option value="Thambuththegama Market">Thambuththegama DEC</option>
          </select>
        </div>
      </div>

      {/* Main Prices Table Card */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-extrabold text-base text-slate-900">
              Today's Wholesale Commodity Bulletin
            </h3>
            <p className="text-xs text-slate-500">
              Verified daily auction prices compiled at 06:00 AM Sri Lanka Standard Time
            </p>
          </div>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-100 text-emerald-800">
            {filteredPrices.length} Commodities Monitored
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-3 px-5">Commodity / Crop</th>
                <th className="py-3 px-4">Market Centre</th>
                <th className="py-3 px-4">Farmgate (Rs/kg)</th>
                <th className="py-3 px-4">Wholesale (Rs/kg)</th>
                <th className="py-3 px-4">Retail (Rs/kg)</th>
                <th className="py-3 px-4">Daily Trend</th>
                <th className="py-3 px-5 text-right">Volume (MT)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredPrices.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3.5 px-5">
                    <span className="font-bold text-slate-900 block">{row.cropName}</span>
                    <span className="text-[10px] text-slate-400">{row.sinhalaName}</span>
                  </td>
                  <td className="py-3.5 px-4 font-medium text-slate-600">{row.marketName}</td>
                  <td className="py-3.5 px-4 font-bold text-emerald-800">
                    Rs. {row.farmgatePriceLKR}
                  </td>
                  <td className="py-3.5 px-4 font-black text-slate-900 text-sm">
                    Rs. {row.wholesalePriceLKR}
                  </td>
                  <td className="py-3.5 px-4 font-medium text-slate-500">
                    Rs. {row.retailPriceLKR}
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        row.trend === "Up"
                          ? "bg-emerald-100 text-emerald-800"
                          : row.trend === "Down"
                          ? "bg-red-100 text-red-800"
                          : "bg-slate-100 text-slate-700"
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
                  <td className="py-3.5 px-5 text-right font-semibold text-slate-800">
                    {row.volumeTradedMT} MT
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Logistics & Transport Cost Calculator (Requirement 11) */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-800 flex items-center justify-center">
            <Truck className="w-5 h-5 text-blue-700" />
          </div>
          <div>
            <h3 className="font-extrabold text-base text-slate-900">
              Farm-to-Market Transport Cost Estimator
            </h3>
            <p className="text-xs text-slate-500">
              Calculate haulage logistics overhead to find your most profitable economic centre
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Farm Origin District
            </label>
            <select
              value={originDistrict}
              onChange={(e) => setOriginDistrict(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold bg-slate-50 focus:ring-2 focus:ring-emerald-500"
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
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Target Economic Centre
            </label>
            <select
              value={destinationMarket}
              onChange={(e) => setDestinationMarket(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold bg-slate-50 focus:ring-2 focus:ring-emerald-500"
            >
              <option value="Dambulla Dedicated Economic Centre">Dambulla DEC</option>
              <option value="Keppetipola Economic Centre">Keppetipola DEC</option>
              <option value="Pettah Wholesale Market">Pettah Wholesale (Colombo)</option>
              <option value="Kandy Wholesale Market">Kandy Market</option>
              <option value="Thambuththegama Market">Thambuththegama DEC</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Cargo Weight (Metric Tons)
            </label>
            <input
              type="number"
              step="0.5"
              value={cargoWeightMT}
              onChange={(e) => setCargoWeightMT(parseFloat(e.target.value) || 1)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>

        {/* Transport Breakdown Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
          <div>
            <span className="text-slate-400 block text-[10px]">Estimated Distance</span>
            <span className="font-extrabold text-base text-slate-900">
              {transportCalc.distanceKm} km
            </span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px]">Total Truck Haulage</span>
            <span className="font-extrabold text-base text-emerald-800">
              {formatCurrencyLKR(transportCalc.estimatedCostLKR)}
            </span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px]">Logistics Overhead / kg</span>
            <span className="font-extrabold text-base text-slate-900">
              Rs. {transportCalc.costPerKgLKR} / kg
            </span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px]">Closest Economic Hub</span>
            <span className="font-bold text-xs text-blue-700 line-clamp-1">
              {transportCalc.recommendedCenter}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
