"use client";

import React, { useEffect, useMemo, useState } from "react";
import useSWR from "swr";
import { Truck, TrendingUp, AlertCircle } from "lucide-react";
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { swrFetcher } from "@/lib/client/fetcher";
import { formatCurrencyLKR } from "@/lib/utils";
import type { DistrictOption } from "@/components/maps/FarmLocationPicker";
import {
  Card,
  ChartCard,
  CHART_TOOLTIP_STYLE,
  ConfidenceBadge,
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
  priceType?: string;
  priceLKRPerKg?: number | null;
  source: string;
  sourceId?: string;
  asOf: string;
  verified?: boolean;
  isEstimate?: boolean;
  stale?: boolean;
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

interface ForecastBundle {
  cropId: string;
  cropName: string;
  marketId: string;
  marketName: string;
  priceType: string;
  status: "ok" | "not_enough_data" | "fallback_baseline";
  method: string;
  trainStart: string;
  trainEnd: string;
  nObservations: number;
  modelSmape: number | null;
  baselineSmape: number | null;
  beatsBaseline: boolean;
  source: string;
  sourceId: string;
  asOfDate: string | null;
  stale: boolean;
  history: Array<{ month: string; observedLKRPerKg: number }>;
  forecasts: Array<{
    horizonStep: number;
    targetDate: string;
    pointForecastLKR: number;
    lower80: number | null;
    upper80: number | null;
    lower95: number | null;
    upper95: number | null;
  }>;
  modelEstimates: Array<{ month: string; estimateLKRPerKg: number; source: string }>;
  availableSeries: Array<{
    cropId: string;
    cropName: string;
    marketId: string;
    marketName: string;
    priceType: string;
    status: string;
    method: string;
    nObservations: number;
    modelSmape: number | null;
    baselineSmape: number | null;
  }>;
}

export default function MarketPricesPage() {
  const [selectedMarket, setSelectedMarket] = useState("ALL");
  const [includeEstimates, setIncludeEstimates] = useState(false);
  const [fcKey, setFcKey] = useState("");
  const [originDistrict, setOriginDistrict] = useState("");
  const [destinationMarket, setDestinationMarket] = useState("");
  const [cargoWeightMT, setCargoWeightMT] = useState("");

  const { data: refData } = useSWR<{ districts: DistrictOption[] }>("/api/reference", swrFetcher);

  const priceQuery = useMemo(() => {
    const qs = new URLSearchParams();
    if (selectedMarket !== "ALL") qs.set("market", selectedMarket);
    if (includeEstimates) qs.set("estimates", "true");
    const s = qs.toString();
    return `/api/market-prices${s ? `?${s}` : ""}`;
  }, [selectedMarket, includeEstimates]);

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
  }>(priceQuery, swrFetcher);

  const forecastUrl = useMemo(() => {
    const qs = new URLSearchParams();
    if (fcKey) {
      const [c, m, pt] = fcKey.split("::");
      if (c) qs.set("crop", c);
      if (m) qs.set("market", m);
      if (pt) qs.set("priceType", pt);
    }
    if (includeEstimates) qs.set("estimates", "true");
    const s = qs.toString();
    return `/api/forecast/prices${s ? `?${s}` : ""}`;
  }, [fcKey, includeEstimates]);

  const { data: fcRes } = useSWR<ForecastBundle>(forecastUrl, swrFetcher);

  const transportQuery = originDistrict && destinationMarket && cargoWeightMT
    ? `/api/transport-estimate?origin=${encodeURIComponent(originDistrict)}&destination=${encodeURIComponent(
        destinationMarket
      )}&weight=${encodeURIComponent(cargoWeightMT)}`
    : null;
  const { data: transportRes } = useSWR<{ estimate: TransportEstimate }>(
    transportQuery,
    swrFetcher
  );

  const districts = refData?.districts || [];
  const markets = useMemo(() => priceRes?.markets ?? [], [priceRes?.markets]);
  const prices = priceRes?.prices || [];
  const estimate = transportRes?.estimate || null;

  useEffect(() => {
    if (destinationMarket && markets.length > 0 && !markets.some((m) => m.code === destinationMarket)) {
      setDestinationMarket("");
    }
  }, [markets, destinationMarket]);

  useEffect(() => {
    if (!fcKey && fcRes?.cropId && fcRes?.marketId) {
      setFcKey(`${fcRes.cropId}::${fcRes.marketId}::${fcRes.priceType}`);
    }
  }, [fcKey, fcRes]);

  const forecastChartData = useMemo(() => {
    if (!fcRes) return [];
    const estByMonth = new Map((fcRes.modelEstimates || []).map((e) => [e.month, e.estimateLKRPerKg]));
    const rows: Array<Record<string, string | number | null>> = fcRes.history.map((h) => ({
      month: h.month,
      observed: h.observedLKRPerKg,
      forecast: null,
      band95: null,
      estimate: includeEstimates ? (estByMonth.get(h.month) ?? null) : null,
    }));

    if (fcRes.history.length > 0 && fcRes.forecasts.length > 0) {
      const last = fcRes.history[fcRes.history.length - 1];
      rows[rows.length - 1].forecast = last.observedLKRPerKg;
    }

    for (const step of fcRes.forecasts) {
      rows.push({
        month: step.targetDate,
        observed: null,
        forecast: step.pointForecastLKR,
        band95:
          step.lower95 !== null && step.upper95 !== null ? Math.round(step.upper95 - step.lower95) : null,
        lower95: step.lower95,
        upper95: step.upper95,
        estimate: includeEstimates ? (estByMonth.get(step.targetDate) ?? null) : null,
      });
    }
    return rows;
  }, [fcRes, includeEstimates]);

  const columns: ColumnDef<MarketPriceItem>[] = [
    {
      key: "cropName",
      header: "Commodity",
      render: (r) => (
        <div className="space-y-0.5">
          <span className="font-medium text-slate-900">{r.cropName}</span>
          {r.isEstimate && (
            <div className="text-2xs font-medium text-amber-700">Model Estimate (World Bank RTFP)</div>
          )}
        </div>
      ),
    },
    {
      key: "marketName",
      header: "Market",
      render: (r) => <span className="text-slate-600">{r.marketName}</span>,
    },
    {
      key: "wholesale",
      header: "Wholesale",
      render: (r) => (
        <span className="font-semibold text-slate-900">
          {r.priceType === "retail" && r.wholesale === r.retail ? "—" : `Rs. ${r.wholesale}`}
        </span>
      ),
    },
    {
      key: "retail",
      header: "Retail / Benchmark",
      render: (r) => <span className="text-slate-700 font-medium">Rs. {r.retail}</span>,
    },
    {
      key: "source",
      header: "Source & Date",
      render: (r) => (
        <SourceBadge
          source={r.isEstimate ? "Model Estimate (WB RTFP)" : r.source}
          asOfDate={r.asOf}
          verified={r.verified !== false && !r.isEstimate && r.source !== "demo"}
          stale={Boolean(r.stale)}
        />
      ),
    },
    {
      key: "trend",
      header: "Daily Δ",
      align: "right",
      render: (r) => (
        <StatusPill
          status={r.isEstimate ? "Estimate" : `${r.priceChangeDailyPct > 0 ? "+" : ""}${r.priceChangeDailyPct}%`}
          tone={
            r.isEstimate
              ? "warning"
              : r.trend === "Up"
                ? "success"
                : r.trend === "Down"
                  ? "danger"
                  : "neutral"
          }
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Market Price Intelligence & Forecasting"
        description="Observed market prices separated strictly from model estimates, with rolling-origin backtested monthly forecasts."
        badge={
          <SourceBadge
            source={priceRes?.source || "demo"}
            asOfDate={priceRes?.asOf}
            verified={Boolean(priceRes?.source && priceRes.source !== "demo")}
            stale={Boolean(prices[0]?.stale)}
          />
        }
        actions={
          <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={includeEstimates}
              onChange={(e) => setIncludeEstimates(e.target.checked)}
              className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
            />
            <span>Show World Bank RTFP Model Estimates</span>
          </label>
        }
      />

      {/* Sourced Price Forecast & Backtest Explorer */}
      {fcRes && (
        <ChartCard
          title={`Monthly Price Forecast — ${fcRes.cropName} (${fcRes.marketName})`}
          description={`Series: ${fcRes.priceType} · Window ${fcRes.trainStart} to ${fcRes.trainEnd} (${fcRes.nObservations} monthly obs)`}
          headerAction={
            <div className="flex flex-wrap items-center gap-2">
              <ConfidenceBadge
                method={
                  fcRes.status === "fallback_baseline"
                    ? "Seasonal-Naive Fallback"
                    : fcRes.method.toUpperCase()
                }
                errorMetric="sMAPE"
                errorValue={fcRes.modelSmape}
                insufficientData={fcRes.status === "not_enough_data"}
              />
              {fcRes.availableSeries.length > 0 && (
                <Select
                  aria-label="Select crop and market forecast series"
                  value={fcKey}
                  onChange={(e) => setFcKey(e.target.value)}
                  className="sm:w-64 text-xs"
                >
                  {fcRes.availableSeries.map((s) => {
                    const k = `${s.cropId}::${s.marketId}::${s.priceType}`;
                    return (
                      <option key={k} value={k}>
                        {s.cropName} — {s.marketName} ({s.priceType}, {s.nObservations}m)
                      </option>
                    );
                  })}
                </Select>
              )}
            </div>
          }
          footer={
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
              <span>
                Backtest vs Seasonal-Naive Baseline:{" "}
                <strong>
                  {fcRes.modelSmape !== null ? `${fcRes.modelSmape}%` : "N/A"} vs{" "}
                  {fcRes.baselineSmape !== null ? `${fcRes.baselineSmape}%` : "N/A"}
                </strong>
                {fcRes.status === "fallback_baseline" &&
                  " · Model did not beat baseline, so seasonal-naive is served."}
              </span>
              <SourceBadge
                source={fcRes.source}
                asOfDate={fcRes.asOfDate}
                verified={true}
                stale={fcRes.stale}
              />
            </div>
          }
        >
          {fcRes.status === "not_enough_data" ? (
            <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3 text-sm text-slate-700">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" aria-hidden="true" />
              <div>
                <strong>Not enough data:</strong> This series has only{" "}
                <strong>{fcRes.nObservations}</strong> monthly observations (minimum 24 required for
                honest backtested forecasting).
              </div>
            </div>
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={forecastChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
                  <XAxis dataKey="month" stroke="var(--chart-neutral)" fontSize={11} />
                  <YAxis stroke="var(--chart-neutral)" fontSize={11} unit=" Rs" />
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                  <Legend wrapperStyle={{ fontSize: "12px" }} />
                  <Area
                    type="monotone"
                    dataKey="upper95"
                    name="95% Upper Bound"
                    stroke="none"
                    fill="var(--chart-area)"
                    fillOpacity={0.5}
                    connectNulls={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="observed"
                    name="Observed Price (Rs/kg)"
                    stroke="var(--chart-primary)"
                    strokeWidth={2.5}
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="forecast"
                    name="3-Month Forecast (Rs/kg)"
                    stroke="var(--chart-secondary)"
                    strokeWidth={2.5}
                    strokeDasharray="5 4"
                  />
                  {includeEstimates && (
                    <Line
                      type="monotone"
                      dataKey="estimate"
                      name="Model Estimate (World Bank RTFP)"
                      stroke="var(--chart-tertiary)"
                      strokeWidth={1.75}
                      dot={false}
                    />
                  )}
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartCard>
      )}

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
          data={prices.slice(0, 80)}
          columns={columns}
          rowKey={(r, idx) => `${r.marketId}-${r.cropId}-${r.isEstimate ? "est" : "obs"}-${idx}`}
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
              <option value="">Select District</option>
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
              <option value="">Select a market</option>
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
              required
              value={cargoWeightMT}
              onChange={(e) => setCargoWeightMT(e.target.value)}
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
