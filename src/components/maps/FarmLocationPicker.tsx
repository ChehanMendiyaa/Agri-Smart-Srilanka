"use client";

import React from "react";
import { MapPin } from "lucide-react";
import { Field, Input, Select } from "@/components/ui";

export interface DistrictOption {
  id: string;
  name: string;
  sinhalaName: string;
  tamilName?: string;
  climateZone: string;
  agroZones: string[];
  elevationMeters: number;
  coordinates: { lat: number; lng: number };
  dsDivisions: string[];
  primarySoilTypes?: string[];
  majorCrops?: string[];
  avgTempCelsius?: number;
}

interface FarmLocationPickerProps {
  districts: DistrictOption[];
  selectedDistrictId: string;
  selectedDsDivision: string;
  agroZone: string;
  elevationM: number;
  latitude: number;
  longitude: number;
  onLocationChange: (loc: {
    districtId: string;
    dsDivision: string;
    agroZone: string;
    elevationM: number;
    latitude: number;
    longitude: number;
  }) => void;
}

export function FarmLocationPicker({
  districts,
  selectedDistrictId,
  selectedDsDivision,
  agroZone,
  elevationM,
  latitude,
  longitude,
  onLocationChange,
}: FarmLocationPickerProps) {
  const currentDistrict =
    districts.find((d) => d.id === selectedDistrictId) || districts[0];

  if (!currentDistrict) {
    return null;
  }

  const handleDistrictChange = (distId: string) => {
    const dist = districts.find((d) => d.id === distId);
    if (!dist) return;
    onLocationChange({
      districtId: dist.id,
      dsDivision: dist.dsDivisions[0] || "General",
      agroZone: dist.agroZones[0] || "WL1",
      elevationM: dist.elevationMeters,
      latitude: dist.coordinates.lat,
      longitude: dist.coordinates.lng,
    });
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 space-y-4">
      <div className="flex items-center gap-2 text-slate-900 font-semibold text-sm">
        <MapPin className="w-4 h-4 text-emerald-600" aria-hidden="true" />
        <span>Farm Location & Agro-Ecological Profile</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="District" htmlFor="farm-district" required>
          <Select
            id="farm-district"
            value={currentDistrict.id}
            onChange={(e) => handleDistrictChange(e.target.value)}
          >
            {districts.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} ({d.sinhalaName}) - {d.climateZone}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="DS Division" htmlFor="farm-ds-division" required>
          <Select
            id="farm-ds-division"
            value={selectedDsDivision || currentDistrict.dsDivisions[0] || "General"}
            onChange={(e) =>
              onLocationChange({
                districtId: currentDistrict.id,
                dsDivision: e.target.value,
                agroZone,
                elevationM,
                latitude,
                longitude,
              })
            }
          >
            {(currentDistrict.dsDivisions.length > 0
              ? currentDistrict.dsDivisions
              : ["General"]
            ).map((ds) => (
              <option key={ds} value={ds}>
                {ds}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-200/70">
        <Field label="Agro-Zone (editable)" htmlFor="farm-agro-zone">
          <Input
            id="farm-agro-zone"
            value={agroZone}
            onChange={(e) =>
              onLocationChange({
                districtId: currentDistrict.id,
                dsDivision: selectedDsDivision,
                agroZone: e.target.value,
                elevationM,
                latitude,
                longitude,
              })
            }
          />
        </Field>

        <Field label="Elevation (m)" htmlFor="farm-elevation">
          <Input
            id="farm-elevation"
            type="number"
            value={elevationM}
            onChange={(e) =>
              onLocationChange({
                districtId: currentDistrict.id,
                dsDivision: selectedDsDivision,
                agroZone,
                elevationM: Number(e.target.value) || 0,
                latitude,
                longitude,
              })
            }
          />
        </Field>

        <Field label="Latitude" htmlFor="farm-lat">
          <Input
            id="farm-lat"
            type="number"
            step="0.0001"
            value={latitude}
            onChange={(e) =>
              onLocationChange({
                districtId: currentDistrict.id,
                dsDivision: selectedDsDivision,
                agroZone,
                elevationM,
                latitude: Number(e.target.value) || currentDistrict.coordinates.lat,
                longitude,
              })
            }
          />
        </Field>

        <Field label="Longitude" htmlFor="farm-lng">
          <Input
            id="farm-lng"
            type="number"
            step="0.0001"
            value={longitude}
            onChange={(e) =>
              onLocationChange({
                districtId: currentDistrict.id,
                dsDivision: selectedDsDivision,
                agroZone,
                elevationM,
                latitude,
                longitude: Number(e.target.value) || currentDistrict.coordinates.lng,
              })
            }
          />
        </Field>
      </div>
    </div>
  );
}
