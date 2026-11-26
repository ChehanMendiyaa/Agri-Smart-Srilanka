"use client";

import React, { useEffect } from "react";
import { MapContainer, TileLayer, CircleMarker, Marker, Popup, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { DistrictOption } from "./FarmLocationPicker";
import { useLanguage } from "@/components/shared/LanguageContext";

export interface MapFarmPin {
  id: string;
  name: string;
  districtName?: string;
  agroZone: string;
  landSizeAcres: number;
  waterSource: string;
  lat: number;
  lng: number;
  cropsSummary?: string;
}

interface SriLankaMapClientProps {
  districts: DistrictOption[];
  farms?: MapFarmPin[];
  selectedDistrictId?: string;
  onDistrictSelect?: (district: DistrictOption) => void;
  onCoordinatePick?: (lat: number, lng: number) => void;
  showFarms?: boolean;
  highlightedFarmId?: string;
}

function MapCenterUpdater({
  districts,
  farms,
  selectedDistrictId,
  highlightedFarmId,
}: {
  districts: DistrictOption[];
  farms: MapFarmPin[];
  selectedDistrictId?: string;
  highlightedFarmId?: string;
}) {
  const map = useMap();

  useEffect(() => {
    if (highlightedFarmId) {
      const farm = farms.find((f) => f.id === highlightedFarmId);
      if (farm) {
        map.flyTo([farm.lat, farm.lng], 10, { duration: 0.7 });
        return;
      }
    }
    if (selectedDistrictId) {
      const dist = districts.find((d) => d.id === selectedDistrictId);
      if (dist) {
        map.flyTo([dist.coordinates.lat, dist.coordinates.lng], 9, { duration: 0.7 });
      }
    }
  }, [selectedDistrictId, highlightedFarmId, districts, farms, map]);

  return null;
}

function ClickCoordinateHandler({
  onPick,
}: {
  onPick?: (lat: number, lng: number) => void;
}) {
  useMapEvents({
    click(e) {
      if (onPick) {
        onPick(
          Math.round(e.latlng.lat * 10000) / 10000,
          Math.round(e.latlng.lng * 10000) / 10000
        );
      }
    },
  });
  return null;
}

const createFarmIcon = (isHighlighted: boolean) =>
  L.divIcon({
    className: "custom-farm-marker",
    html: `<div style="width:${isHighlighted ? 16 : 12}px;height:${
      isHighlighted ? 16 : 12
    }px;border-radius:9999px;background:${
      isHighlighted ? "var(--accent-harvest)" : "var(--brand-primary)"
    };border:2px solid var(--surface);box-shadow:0 1px 4px rgba(28,25,23,0.18);"></div>`,
    iconSize: [isHighlighted ? 16 : 12, isHighlighted ? 16 : 12],
    iconAnchor: [isHighlighted ? 8 : 6, isHighlighted ? 8 : 6],
  });

export default function SriLankaMapClient({
  districts,
  farms = [],
  selectedDistrictId,
  onDistrictSelect,
  onCoordinatePick,
  showFarms = true,
  highlightedFarmId,
}: SriLankaMapClientProps) {
  const { t } = useLanguage();
  return (
    <MapContainer
      center={[7.8731, 80.7718]}
      zoom={7}
      scrollWheelZoom={false}
      className="w-full h-full min-h-[340px]"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <MapCenterUpdater
        districts={districts}
        farms={farms}
        selectedDistrictId={selectedDistrictId}
        highlightedFarmId={highlightedFarmId}
      />
      <ClickCoordinateHandler onPick={onCoordinatePick} />

      {districts.map((d) => {
        const isSelected = selectedDistrictId === d.id;
        return (
          <CircleMarker
            key={d.id}
            center={[d.coordinates.lat, d.coordinates.lng]}
            radius={isSelected ? 9 : 6}
            pathOptions={{
              color: isSelected ? "var(--brand-forest)" : "var(--brand-green)",
              weight: isSelected ? 2.5 : 1.5,
              fillColor: isSelected ? "var(--brand-green)" : "var(--surface-green)",
              fillOpacity: 0.85,
            }}
            eventHandlers={{
              click: () => {
                if (onDistrictSelect) onDistrictSelect(d);
              },
            }}
          >
            <Popup>
              <div className="text-xs space-y-1 min-w-[160px]">
                <div className="font-semibold text-slate-900">
                  {d.name} <span className="text-slate-500 font-normal">({d.sinhalaName})</span>
                </div>
                <div className="text-slate-600">
                  {d.climateZone} · {d.agroZones.join(", ")}
                </div>
                <div className="text-slate-500">
                  {t.map.elevation}: {d.elevationMeters}m
                  {typeof d.avgTempCelsius === "number" ? ` · ${d.avgTempCelsius}°C` : ""}
                </div>
                {d.majorCrops && d.majorCrops.length > 0 && (
                  <div className="pt-1 border-t border-slate-100 text-emerald-700 font-medium">
                    {d.majorCrops.slice(0, 4).join(", ")}
                  </div>
                )}
              </div>
            </Popup>
          </CircleMarker>
        );
      })}

      {showFarms &&
        farms.map((farm) => {
          const isHighlighted = highlightedFarmId === farm.id;
          return (
            <Marker
              key={farm.id}
              position={[farm.lat, farm.lng]}
              icon={createFarmIcon(isHighlighted)}
            >
              <Popup>
                <div className="text-xs space-y-1 min-w-[180px]">
                  <div className="font-semibold text-slate-900">{farm.name}</div>
                  <div className="text-slate-600">{farm.landSizeAcres} Acres</div>
                  <div className="text-slate-500">
                    {farm.districtName || ""} ({farm.agroZone}) · {farm.waterSource}
                  </div>
                  {farm.cropsSummary && (
                    <div className="pt-1 border-t border-slate-100 text-amber-700 font-medium">
                      {farm.cropsSummary}
                    </div>
                  )}
                </div>
              </Popup>
            </Marker>
          );
        })}
    </MapContainer>
  );
}
