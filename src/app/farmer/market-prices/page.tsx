"use client";

import React, { useEffect, useMemo, useState } from "react";
import useSWR from "swr";
import { Truck } from "lucide-react";
import { swrFetcher } from "@/lib/client/fetcher";
import { formatCurrencyLKR } from "@/lib/utils";
import type { DistrictOption } from "@/components/maps/FarmLocationPicker";
import {
  Card,
  PageHeader,
  StatusPill,
  SourceBadge,
  DataTable,
  EmptyState,
  Field,
  Input,
  Select,
  Skeleton,
  ErrorState,
  type ColumnDef,
} from "@/components/ui";

interface MarketPriceItem {
  marketId: string;
  marketCode: string;
  marketName: string;
  cropId: string;
  cropName: string;
  farmgate: number;
  wholesale: number;
  retail: number;
  priceChangeDailyPct: number;
  trend: "Up" | "Down" | "Stable";
  volumeTradedMT: number;
  source: string;
  asOf: string;
}

interface MarketItem {
  id: string;
  code: string;
  name: string;
}

interface TransportEstimate {
  originDistrict: string;
  destinationMarket: string;
  distanceKm: number;
  estimatedCostLKR: number;
  costPerKgLKR: number;
  recommendedCenter: string;
  source: string;
}

export default function MarketPricesPage() {
  const [selectedMarket, setSelectedMarket] = useState("ALL");
  const [originDistrict, setOriginDistrict] = useState("Nuwara Eliya");
  const [destinationMarket, setDestinationMarket] = useState("DAMBULLA");
  const [cargoWeightMT, setCargoWeightMT] = useState(2.5);

  const { data: refData } = useSWR<{ districts: DistrictOption[] }>("/api/reference", swrFetcher);
  const {
    data: priceRes,
    error,
    isLoading,
    mutate,
  } = useSWR<{
    source: string;
    asOf: string | null;
    markets: MarketItem[];
    prices: MarketPriceItem[];
  }>(
    `/api/market-prices${
      selectedMarket !== "ALL" ? `?market=${encodeURIComponent(selectedMarket)}` : ""
    }`,
    swrFetcher
  );

  const { data: transportRes } = useSWR<{ estimate: TransportEstimate }>(
    `/api/transport-estimate?origin=${encodeURIComponent(originDistrict)}&destination=${encodeURIComponent(
      destinationMarket
    )}&weight=${encodeURIComponent(String(cargoWeightMT || 1))}`,
    swrFetcher
  );

  const districts = refData?.districts || [];
  const markets = useMemo(() => priceRes?.markets ?? [], [priceRes?.markets]);
  const prices = priceRes?.prices || [];
  const estimate = transportRes?.estimate || null;

  useEffect(() => {
    if (markets.length > 0 && !markets.some((m) => m.code === destinationMarket)) {
      setDestinationMarket(markets[0].code);
    }
  }, [markets, destinationMarket]);

  const columns: ColumnDef<MarketPriceItem>[] = [
    {
      key: "cropName",
      header: "Commodity",
      render: (r) => <span className="font-medium text-slate-900">{r.cropName}</span>,
    },
    {
      key: "marketName",
      header: "Market",
      render: (r) => <span className="text-slate-600">{r.marketName}</span>,
    },
    {
      key: "farmgate",
      header: "Farmgate",
      render: (r) => <span className="font-medium text-emerald-700">Rs. {r.farmgate}</span>,
    },
    {
      key: "wholesale",
      header: "Wholesale",
      render: (r) => <span className="font-semibold text-slate-900">Rs. {r.wholesale}</span>,
    },
    {
      key: "retail",
      header: "Retail",
      render: (r) => <span className="text-slate-600">Rs. {r.retail}</span>,
    },
    {
      key: "trend",
      header: "Trend",
      render: (r) => (
        <StatusPill
          status={`${r.priceChangeDailyPct > 0 ? "+" : ""}${r.priceChangeDailyPct}%`}
          tone={r.trend === "Up" ? "success" : r.trend === "Down" ? "danger" : "neutral"}
        />
      ),
    },
    {
      key: "volume",
      header: "Volume",
      align: "right",
      render: (r) => <span className="font-medium text-slate-700">{r.volumeTradedMT} MT</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Market Price Intelligence"
        description="Market prices across Sri Lankan Economic Centres stored in the MongoDB price bulletin."
        badge={
          <SourceBadge
            source={priceRes?.source || "demo"}
            asOfDate={priceRes?.asOf}
            verified={Boolean(priceRes?.source && priceRes.source !== "demo")}
          />
        }
      />

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelectedMarket("ALL")}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
            selectedMarket === "ALL"
              ? "bg-emerald-600 text-white border-emerald-600"
              : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
          }`}
        >
          All Centres
        </button>
        {markets.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setSelectedMarket(m.code)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              selectedMarket === m.code
                ? "bg-emerald-600 text-white border-emerald-600"
                : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
            }`}
          >
            {m.name}
          </button>
        ))}
      </div>

      {isLoading ? (
        <Skeleton className="h-72 w-full rounded-xl" />
      ) : error ? (
        <ErrorState
          title="Could not load market prices"
          message={error.message}
          onRetry={() => mutate()}
        />
      ) : prices.length === 0 ? (
        <EmptyState
          title="No market price records"
          description="Select another market or import price records from Admin."
        />
      ) : (
        <DataTable<MarketPriceItem>
          data={prices}
          columns={columns}
          rowKey={(r, idx) => `${r.marketId}-${r.cropId}-${idx}`}
        />
      )}

      <Card className="space-y-5">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2.5">
            <Truck className="w-5 h-5 text-blue-600" aria-hidden="true" />
            <div>
              <h2 className="font-semibold text-base text-slate-900">Transport Cost Estimator</h2>
              <p className="text-xs text-slate-500">
                Calculated from database district and market coordinates; verify actual haulier quotes.
              </p>
            </div>
          </div>
          {estimate && <SourceBadge source={estimate.source} verified={false} />}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Field label="Origin District" htmlFor="tr-origin">
            <Select
              id="tr-origin"
              value={originDistrict}
              onChange={(e) => setOriginDistrict(e.target.value)}
            >
              {districts.map((d) => (
                <option key={d.id} value={d.name}>
                  {d.name}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Target Market" htmlFor="tr-market">
            <Select
              id="tr-market"
              value={destinationMarket}
              onChange={(e) => setDestinationMarket(e.target.value)}
            >
              {markets.map((m) => (
                <option key={m.id} value={m.code}>
                  {m.name}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Cargo Weight (MT)" htmlFor="tr-weight">
            <Input
              id="tr-weight"
              type="number"
              step="0.5"
              min="0.1"
              value={cargoWeightMT}
              onChange={(e) => setCargoWeightMT(parseFloat(e.target.value) || 0.5)}
            />
          </Field>
        </div>

        {estimate && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-lg bg-slate-50 border border-slate-200/70 text-xs">
            <div>
              <span className="text-slate-500 block">Estimated Distance</span>
              <span className="font-semibold text-base text-slate-900">
                {estimate.distanceKm} km
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">Estimated Haulage</span>
              <span className="font-semibold text-base text-emerald-700">
                {formatCurrencyLKR(estimate.estimatedCostLKR)}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">Cost / kg</span>
              <span className="font-semibold text-base text-slate-900">
                Rs. {estimate.costPerKgLKR}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">Destination Hub</span>
              <span className="font-medium text-sm text-blue-700 line-clamp-1">
                {estimate.recommendedCenter}
              </span>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
