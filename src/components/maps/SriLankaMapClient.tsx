"use client";

import React, { useEffect } from "react";
import { MapContainer, TileLayer, CircleMarker, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { SRI_LANKA_DISTRICTS, DistrictData } from "@/lib/data/sriLankaDistricts";
import { DEMO_FARMS } from "@/lib/data/demoFarms";

interface SriLankaMapClientProps {
  selectedDistrictId?: string;
  onDistrictSelect?: (district: DistrictData) => void;
  showFarms?: boolean;
  highlightedFarmId?: string;
}

function MapCenterUpdater({
  selectedDistrictId,
  highlightedFarmId,
}: {
  selectedDistrictId?: string;
  highlightedFarmId?: string;
}) {
  const map = useMap();

  useEffect(() => {
    if (highlightedFarmId) {
      const farm = DEMO_FARMS.find((f) => f.id === highlightedFarmId);
      if (farm) {
        map.flyTo([farm.coordinates.lat, farm.coordinates.lng], 10, { duration: 0.7 });
        return;
      }
    }
    if (selectedDistrictId) {
      const dist = SRI_LANKA_DISTRICTS.find((d) => d.id === selectedDistrictId);
      if (dist) {
        map.flyTo([dist.coordinates.lat, dist.coordinates.lng], 9, { duration: 0.7 });
      }
    }
  }, [selectedDistrictId, highlightedFarmId, map]);

  return null;
}

const createFarmIcon = (isHighlighted: boolean) =>
  L.divIcon({
    className: "custom-farm-marker",
    html: `<div style="width:${isHighlighted ? 16 : 12}px;height:${
      isHighlighted ? 16 : 12
    }px;border-radius:9999px;background:${
      isHighlighted ? "#d97706" : "#f59e0b"
    };border:2px solid #ffffff;box-shadow:0 1px 4px rgba(0,0,0,0.3);"></div>`,
    iconSize: [isHighlighted ? 16 : 12, isHighlighted ? 16 : 12],
    iconAnchor: [isHighlighted ? 8 : 6, isHighlighted ? 8 : 6],
  });

export default function SriLankaMapClient({
  selectedDistrictId,
  onDistrictSelect,
  showFarms = true,
  highlightedFarmId,
}: SriLankaMapClientProps) {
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
        selectedDistrictId={selectedDistrictId}
        highlightedFarmId={highlightedFarmId}
      />

      {SRI_LANKA_DISTRICTS.map((d) => {
        const isSelected = selectedDistrictId === d.id;
        return (
          <CircleMarker
            key={d.id}
            center={[d.coordinates.lat, d.coordinates.lng]}
            radius={isSelected ? 9 : 6}
            pathOptions={{
              color: isSelected ? "#065f46" : "#059669",
              weight: isSelected ? 2.5 : 1.5,
              fillColor: isSelected ? "#10b981" : "#34d399",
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
                  Elevation: {d.elevationMeters}m · {d.avgTempCelsius}°C
                </div>
                <div className="pt-1 border-t border-slate-100 text-emerald-700 font-medium">
                  {d.majorCrops.slice(0, 4).join(", ")}
                </div>
              </div>
            </Popup>
          </CircleMarker>
        );
      })}

      {showFarms &&
        DEMO_FARMS.map((farm) => {
          const isHighlighted = highlightedFarmId === farm.id;
          return (
            <Marker
              key={farm.id}
              position={[farm.coordinates.lat, farm.coordinates.lng]}
              icon={createFarmIcon(isHighlighted)}
            >
              <Popup>
                <div className="text-xs space-y-1 min-w-[180px]">
                  <div className="font-semibold text-slate-900">{farm.name}</div>
                  <div className="text-slate-600">
                    {farm.farmerName} · {farm.landSizeAcres} Acres
                  </div>
                  <div className="text-slate-500">
                    {farm.districtName} ({farm.agroZone}) · {farm.waterSource}
                  </div>
                  <div className="pt-1 border-t border-slate-100 text-amber-700 font-medium">
                    {farm.activeCrops.map((c) => c.cropName).join(", ")}
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
    </MapContainer>
  );
}
