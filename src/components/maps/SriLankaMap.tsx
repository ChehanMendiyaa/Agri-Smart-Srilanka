"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import { SRI_LANKA_DISTRICTS, DistrictData } from "@/lib/data/sriLankaDistricts";
import { Map, List } from "lucide-react";

const SriLankaMapClient = dynamic(() => import("./SriLankaMapClient"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full min-h-[340px] flex items-center justify-center bg-slate-50 text-slate-500 text-xs">
      Loading OpenStreetMap...
    </div>
  ),
});

interface SriLankaMapProps {
  selectedDistrictId?: string;
  onDistrictSelect?: (district: DistrictData) => void;
  showFarms?: boolean;
  highlightedFarmId?: string;
  className?: string;
}

export function SriLankaMap({
  selectedDistrictId,
  onDistrictSelect,
  showFarms = true,
  highlightedFarmId,
  className = "h-[420px] w-full",
}: SriLankaMapProps) {
  const [viewMode, setViewMode] = useState<"map" | "list">("map");

  return (
    <div className={`relative overflow-hidden border border-slate-200 bg-white rounded-xl flex flex-col ${className}`}>
      {/* Minimal Top Bar */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-slate-200 bg-white shrink-0">
        <div className="flex items-center gap-3 text-xs text-slate-600">
          <span className="font-medium text-slate-900">Sri Lanka GIS</span>
          <span className="hidden sm:inline-flex items-center gap-1.5 text-slate-500">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            Districts
          </span>
          {showFarms && (
            <span className="hidden sm:inline-flex items-center gap-1.5 text-slate-500">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              Farms
            </span>
          )}
        </div>

        <div className="flex items-center bg-slate-100 p-0.5 rounded-lg text-xs">
          <button
            type="button"
            onClick={() => setViewMode("map")}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-medium transition-colors ${
              viewMode === "map" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500 hover:text-slate-800"
            }`}
          >
            <Map className="w-3.5 h-3.5" />
            <span>Map</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode("list")}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-medium transition-colors ${
              viewMode === "list" ? "bg-white text-slate-900 shadow-xs" : "text-slate-500 hover:text-slate-800"
            }`}
          >
            <List className="w-3.5 h-3.5" />
            <span>Districts ({SRI_LANKA_DISTRICTS.length})</span>
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 min-h-0 relative">
        {viewMode === "map" ? (
          <SriLankaMapClient
            selectedDistrictId={selectedDistrictId}
            onDistrictSelect={onDistrictSelect}
            showFarms={showFarms}
            highlightedFarmId={highlightedFarmId}
          />
        ) : (
          <div className="h-full overflow-y-auto p-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 bg-slate-50/50">
            {SRI_LANKA_DISTRICTS.map((d) => {
              const isSelected = selectedDistrictId === d.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    if (onDistrictSelect) onDistrictSelect(d);
                    setViewMode("map");
                  }}
                  className={`text-left p-3 rounded-lg border transition-colors ${
                    isSelected
                      ? "bg-emerald-50 border-emerald-300"
                      : "bg-white border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-xs text-slate-900">{d.name}</span>
                    <span className="text-2xs px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-medium">
                      {d.climateZone}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {d.agroZones.join(", ")} · {d.elevationMeters}m
                  </p>
                  <p className="text-xs text-emerald-700 mt-1 truncate">
                    {d.majorCrops.slice(0, 3).join(", ")}
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
