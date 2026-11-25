"use client";

import React, { useState } from "react";
import { DEMO_HARVEST_LISTINGS, HarvestListing } from "@/lib/data/demoFarms";
import { SRI_LANKA_DISTRICTS } from "@/lib/data/sriLankaDistricts";
import { ShoppingCart, Search, MapPin, CheckCircle2, Phone } from "lucide-react";
import { formatKg } from "@/lib/utils";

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
      `Demo request for ${formatKg(item.quantityKg)} of ${item.cropName} saved in this browser only. It was not sent to ${item.farmerName}.`
    );
    setTimeout(() => setOrderSubmitted(null), 5000);
  };

  return (
    <div className="space-y-6">
      <div className="card border-l-4 border-l-amber-600">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Harvest Marketplace
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Browse illustrative sample listings. No farmer identity or harvest has been verified.
        </p>
      </div>

      <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
        <strong>DEMO MARKETPLACE.</strong> Listings, grades, quantities and farmer details are sample data. Purchase requests are not transmitted and no buyer/farmer contact service is connected.
      </div>

      {orderSubmitted && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{orderSubmitted}</span>
        </div>
      )}

      {/* Search & Filters */}
      <div className="card">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-6 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search crop (Carrot, Beans, Paddy...)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input pl-9"
            />
          </div>

          <div className="sm:col-span-3">
            <select
              value={districtFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
              className="select"
            >
              <option value="ALL">All Districts</option>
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
              className="select"
            >
              <option value="ALL">All Grades</option>
              <option value="Grade A (Export / Supermarket)">Grade A</option>
              <option value="Grade B (Standard Market)">Grade B</option>
              <option value="Grade C (Processing)">Grade C</option>
            </select>
          </div>
        </div>
      </div>

      {/* Listings */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {filteredListings.map((item) => (
          <div key={item.id} className="card p-0 overflow-hidden flex flex-col justify-between">
            <div className="relative h-40 bg-slate-100">
              <img src={item.photo} alt={item.cropName} className="w-full h-full object-cover" />
              <div className="absolute top-3 left-3">
                <span className="badge bg-emerald-600 text-white">{item.status}</span>
              </div>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-semibold text-base text-slate-900">{item.cropName}</h2>
                    <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span>
                        {item.farmName} ({item.district})
                      </span>
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-bold text-base text-slate-900">
                      Rs. {item.askingPricePerKgLKR}
                    </div>
                    <div className="text-2xs text-slate-400">/ kg</div>
                  </div>
                </div>

                <span className="badge bg-slate-100 text-slate-600">{item.qualityGrade}</span>

                <div className="grid grid-cols-2 gap-2 p-3 rounded-lg bg-slate-50 border border-slate-200/70 text-xs">
                  <div>
                    <span className="text-slate-400 block">Available</span>
                    <span className="font-semibold text-slate-900">{formatKg(item.quantityKg)}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Harvest Date</span>
                    <span className="font-semibold text-amber-700">{item.expectedDate}</span>
                  </div>
                </div>

                <div className="text-xs text-slate-500">
                  Grower: <strong className="text-slate-800">{item.farmerName}</strong>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleOrder(item)}
                  className="btn bg-amber-600 hover:bg-amber-700 text-white flex-1 text-xs py-2.5"
                >
                  <ShoppingCart className="w-3.5 h-3.5" />
                  <span>Request Purchase</span>
                </button>
                <a
                  href={`tel:${item.farmerPhone}`}
                  className="btn-secondary p-2.5"
                  title="Call Farmer"
                  aria-label="Call Farmer"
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
