"use client";

import React, { useState } from "react";
import { DEMO_HARVEST_LISTINGS, HarvestListing } from "@/lib/data/demoFarms";
import { SRI_LANKA_DISTRICTS } from "@/lib/data/sriLankaDistricts";
import {
  ShoppingCart,
  Search,
  Filter,
  MapPin,
  Calendar,
  CheckCircle2,
  Phone,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { formatCurrencyLKR, formatKg } from "@/lib/utils";

export default function BuyerMarketplacePage() {
  const [districtFilter, setDistrictFilter] = useState("ALL");
  const [gradeFilter, setGradeFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [orderSubmitted, setOrderSubmitted] = useState<string | null>(null);

  const filteredListings = DEMO_HARVEST_LISTINGS.filter((item) => {
    if (districtFilter !== "ALL" && item.district !== districtFilter) return false;
    if (gradeFilter !== "ALL" && item.qualityGrade !== gradeFilter) return false;
    if (searchQuery && !item.cropName.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const handleOrder = (item: HarvestListing) => {
    setOrderSubmitted(
      `Purchase request for ${formatKg(item.quantityKg)} of ${item.cropName} submitted to ${item.farmerName}. Confirmation SMS dispatched.`
    );
    setTimeout(() => setOrderSubmitted(null), 5000);
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-amber-950 via-slate-900 to-amber-900 text-white rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-800/80 border border-amber-700 text-xs font-bold text-amber-200 mb-2">
            <ShoppingCart className="w-3.5 h-3.5" />
            <span>Direct Commercial Off-Take & Forward Contracting</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Fresh Produce Harvest Marketplace
          </h1>
          <p className="text-amber-100/90 text-xs sm:text-sm mt-1 max-w-xl">
            Procure directly from verified commercial farms across all 25 districts. Transparent farm-gate pricing and guaranteed pre-harvest batch reservations.
          </p>
        </div>
      </div>

      {orderSubmitted && (
        <div className="p-4 rounded-2xl bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-bold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>{orderSubmitted}</span>
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
          <div className="sm:col-span-6 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search by crop name (e.g. Carrot, Beans, Paddy, Red Onion)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div className="sm:col-span-3">
            <select
              value={districtFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold bg-slate-50 focus:ring-2 focus:ring-amber-500"
            >
              <option value="ALL">All 25 Districts</option>
              {SRI_LANKA_DISTRICTS.map((d) => (
                <option key={d.id} value={d.name}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-3">
            <select
              value={gradeFilter}
              onChange={(e) => setGradeFilter(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold bg-slate-50 focus:ring-2 focus:ring-amber-500"
            >
              <option value="ALL">All Quality Grades</option>
              <option value="Grade A (Export / Supermarket)">Grade A (Supermarket/Export)</option>
              <option value="Grade B (Standard Market)">Grade B (Standard Wholesale)</option>
              <option value="Grade C (Processing)">Grade C (Processing)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Harvest Listings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredListings.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-lg transition-all flex flex-col justify-between"
          >
            <div className="relative h-44 bg-slate-900">
              <img src={item.photo} alt={item.cropName} className="w-full h-full object-cover" />
              <div className="absolute top-3 left-3">
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-600 text-white font-bold text-[10px] shadow-sm">
                  {item.status}
                </span>
              </div>
              <div className="absolute bottom-3 left-3 bg-slate-950/80 backdrop-blur-md px-2 py-0.5 rounded text-white text-[10px] font-semibold">
                {item.qualityGrade}
              </div>
            </div>

            <div className="p-5 space-y-4">
              <div>
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-extrabold text-base text-slate-900">{item.cropName}</h3>
                    <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span>{item.farmName} ({item.district})</span>
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="font-black text-slate-900 text-base">
                      Rs. {item.askingPricePerKgLKR}
                    </span>
                    <span className="text-[10px] text-slate-400 block">/ kg asking</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 mt-3 p-3 rounded-2xl bg-slate-50 border border-slate-100 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Volume Available</span>
                    <span className="font-extrabold text-slate-900">{formatKg(item.quantityKg)}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Harvest Date</span>
                    <span className="font-bold text-amber-800">{item.expectedDate}</span>
                  </div>
                </div>

                <div className="mt-3 text-[11px] text-slate-500">
                  Grower: <strong>{item.farmerName}</strong> • {item.farmerPhone}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
                <button
                  onClick={() => handleOrder(item)}
                  className="flex-1 py-2.5 rounded-xl bg-amber-800 hover:bg-amber-900 text-white font-bold text-xs shadow-sm transition-all flex items-center justify-center gap-1.5"
                >
                  <ShoppingCart className="w-3.5 h-3.5" />
                  <span>Submit Purchase Request</span>
                </button>
                <a
                  href={`tel:${item.farmerPhone}`}
                  className="p-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 transition-colors"
                  title="Call Farmer"
                >
                  <Phone className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
