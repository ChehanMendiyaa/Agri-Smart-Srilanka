"use client";

import React, { useState } from "react";
import { SRI_LANKA_DISTRICTS, getDistrictById } from "@/lib/data/sriLankaDistricts";
import { MapPin } from "lucide-react";

interface FarmLocationPickerProps {
  selectedDistrictId: string;
  selectedDsDivision?: string;
  onLocationChange: (loc: {
    districtId: string;
    districtName: string;
    dsDivision: string;
    agroZone: string;
    elevationMeters: number;
    coordinates: { lat: number; lng: number };
  }) => void;
}

export function FarmLocationPicker({
  selectedDistrictId,
  selectedDsDivision,
  onLocationChange,
}: FarmLocationPickerProps) {
  const currentDistrict = getDistrictById(selectedDistrictId) || SRI_LANKA_DISTRICTS[0];
  const [dsDivision, setDsDivision] = useState(
    selectedDsDivision || currentDistrict.dsDivisions[0] || "General"
  );

  const handleDistrictChange = (distId: string) => {
    const dist = getDistrictById(distId);
    if (!dist) return;
    const defaultDs = dist.dsDivisions[0] || "General";
    setDsDivision(defaultDs);
    onLocationChange({
      districtId: dist.id,
      districtName: dist.name,
      dsDivision: defaultDs,
      agroZone: dist.agroZones[0],
      elevationMeters: dist.elevationMeters,
      coordinates: dist.coordinates,
    });
  };

  const handleDsChange = (ds: string) => {
    setDsDivision(ds);
    onLocationChange({
      districtId: currentDistrict.id,
      districtName: currentDistrict.name,
      dsDivision: ds,
      agroZone: currentDistrict.agroZones[0],
      elevationMeters: currentDistrict.elevationMeters,
      coordinates: currentDistrict.coordinates,
    });
  };

  return (
    <div className="card space-y-4">
      <div className="flex items-center gap-2 text-slate-900 font-semibold text-sm">
        <MapPin className="w-4 h-4 text-emerald-600" />
        <span>Farm Location & Agro-Ecological Profile</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="label">District</label>
          <select
            value={currentDistrict.id}
            onChange={(e) => handleDistrictChange(e.target.value)}
            className="select"
          >
            {SRI_LANKA_DISTRICTS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} ({d.sinhalaName}) - {d.climateZone}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="label">Divisional Secretariat (DS Division)</label>
          <select
            value={dsDivision}
            onChange={(e) => handleDsChange(e.target.value)}
            className="select"
          >
            {currentDistrict.dsDivisions.map((ds) => (
              <option key={ds} value={ds}>
                {ds}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-100">
        <div>
          <span className="text-xs text-slate-500 block">Agro-Zone</span>
          <span className="text-sm font-medium text-slate-900">
            {currentDistrict.agroZones.join(", ")}
          </span>
        </div>
        <div>
          <span className="text-xs text-slate-500 block">Elevation</span>
          <span className="text-sm font-medium text-slate-900">
            {currentDistrict.elevationMeters} m
          </span>
        </div>
        <div>
          <span className="text-xs text-slate-500 block">Climate Zone</span>
          <span className="text-sm font-medium text-slate-900">
            {currentDistrict.climateZone}
          </span>
        </div>
        <div>
          <span className="text-xs text-slate-500 block">Coordinates</span>
          <span className="text-sm font-medium text-slate-900">
            {currentDistrict.coordinates.lat.toFixed(2)}°N, {currentDistrict.coordinates.lng.toFixed(2)}°E
          </span>
        </div>
      </div>
    </div>
  );
}
