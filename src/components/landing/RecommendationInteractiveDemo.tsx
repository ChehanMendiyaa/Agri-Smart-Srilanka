"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import useSWR from "swr";
import { ArrowRight, AlertTriangle } from "lucide-react";
import { swrFetcher } from "@/lib/client/fetcher";
import { useLanguage } from "@/components/shared/LanguageContext";
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  Field,
  Select,
  Skeleton,
  SourceBadge,
} from "@/components/ui";
import {
  formatKgIntl,
  formatLkrIntl,
  formatNumberIntl,
  getLocale,
} from "@/lib/shared/formatters";
import type { RecommendationResult } from "@/lib/shared/cropTypes";

interface DistrictOption {
  id: string;
  name: string;
  climateZone: string;
  agroZones: string[];
  elevationMeters: number;
  primarySoilTypes: string[];
  source?: string;
  asOfDate?: string;
}

interface ReferencePayload {
  districts: DistrictOption[];
}

interface RecommendationPayload {
  count: number;
  evaluatedAt: string;
  recommendations: RecommendationResult[];
}

export function RecommendationInteractiveDemo() {
  const { t, language } = useLanguage();
  const locale = getLocale(language);

  const {
    data: refData,
    error: refError,
    isLoading: refLoading,
    mutate: retryRef,
  } = useSWR<ReferencePayload>("/api/reference", swrFetcher);

  const districts = refData?.districts || [];

  const [selectedDistrictId, setSelectedDistrictId] = useState("nuwara-eliya");
  const [season, setSeason] = useState<"Maha" | "Yala">("Maha");
  const [waterSource, setWaterSource] = useState<
    "Irrigated (Major Tank)" | "Drip / Sprinkler" | "Rainfed"
  >("Drip / Sprinkler");
  const [landType, setLandType] = useState<"Upland / Highlands" | "Lowland (Paddy Field)">(
    "Upland / Highlands"
  );

  const [recommendations, setRecommendations] = useState<RecommendationResult[]>([]);
  const [evaluatedAt, setEvaluatedAt] = useState<string | null>(null);
  const [evalLoading, setEvalLoading] = useState(false);
  const [evalError, setEvalError] = useState<string | null>(null);

  const runEvaluation = async (districtId: string) => {
    setEvalLoading(true);
    setEvalError(null);
    try {
      const res = await fetch("/api/crop-recommendation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          districtId,
          currentSeason: season,
          landSizeAcres: 2.0,
          waterSource,
          landType,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Unable to evaluate crop suitability.");
      }
      const payload = (json.data || json) as RecommendationPayload;
      setRecommendations(payload.recommendations || []);
      setEvaluatedAt(payload.evaluatedAt || new Date().toISOString());
    } catch (err) {
      setEvalError(err instanceof Error ? err.message : "Unable to evaluate crop suitability.");
    } finally {
      setEvalLoading(false);
    }
  };

  useEffect(() => {
    if (districts.length > 0 && recommendations.length === 0 && !evalLoading && !evalError) {
      const preferred =
        districts.find((d) => d.id === selectedDistrictId)?.id || districts[0].id;
      if (preferred !== selectedDistrictId) {
        setSelectedDistrictId(preferred);
      }
      void runEvaluation(preferred);
    }
    // Initial public demo load only when reference districts arrive
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [districts.length]);

  const currentDistrict =
    districts.find((d) => d.id === selectedDistrictId) || districts[0] || null;

  return (
    <section id="crop-intelligence" className="section border-b border-slate-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="section-header mb-0 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="section-title">{t.cropRec.title}</h2>
            <p className="section-subtitle">{t.cropRec.subtitle}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <SourceBadge
              source={currentDistrict?.source || "Department of Agriculture / Reference DB"}
              asOfDate={currentDistrict?.asOfDate || evaluatedAt}
              locale={locale}
            />
            <Link href="/login?mode=register" className="btn-secondary text-xs py-1.5 px-3">
              {t.auth.registerTab}
            </Link>
          </div>
        </div>

        <Card className="space-y-4">
          {refError ? (
            <ErrorState message={refError.message} onRetry={() => void retryRef()} retryLabel={t.common.retry} />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
              <Field label={t.cropRec.selectDistrict} htmlFor="demo-district">
                <Select
                  id="demo-district"
                  value={selectedDistrictId}
                  onChange={(e) => setSelectedDistrictId(e.target.value)}
                  disabled={refLoading || districts.length === 0}
                >
                  {districts.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.climateZone})
                    </option>
                  ))}
                </Select>
              </Field>

              <Field label={t.cropRec.selectSeason} htmlFor="demo-season">
                <Select
                  id="demo-season"
                  value={season}
                  onChange={(e) => setSeason(e.target.value as "Maha" | "Yala")}
                >
                  <option value="Maha">Maha</option>
                  <option value="Yala">Yala</option>
                </Select>
              </Field>

              <Field label={t.cropRec.waterSource} htmlFor="demo-water">
                <Select
                  id="demo-water"
                  value={waterSource}
                  onChange={(e) =>
                    setWaterSource(
                      e.target.value as "Irrigated (Major Tank)" | "Drip / Sprinkler" | "Rainfed"
                    )
                  }
                >
                  <option value="Drip / Sprinkler">Drip / Sprinkler</option>
                  <option value="Irrigated (Major Tank)">Irrigated (Major Tank)</option>
                  <option value="Rainfed">Rainfed</option>
                </Select>
              </Field>

              <Field label={t.cropRec.soilType} htmlFor="demo-land">
                <Select
                  id="demo-land"
                  value={landType}
                  onChange={(e) =>
                    setLandType(e.target.value as "Upland / Highlands" | "Lowland (Paddy Field)")
                  }
                >
                  <option value="Upland / Highlands">Upland / Highlands</option>
                  <option value="Lowland (Paddy Field)">Lowland (Paddy Field)</option>
                </Select>
              </Field>

              <Button
                type="button"
                loading={evalLoading}
                disabled={districts.length === 0}
                onClick={() => void runEvaluation(selectedDistrictId)}
                className="w-full"
                rightIcon={<ArrowRight className="w-4 h-4" aria-hidden="true" />}
              >
                {t.cropRec.evaluateBtn}
              </Button>
            </div>
          )}

          {currentDistrict && (
            <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-3 text-xs text-slate-600">
              <span>
                Zone: <strong className="text-slate-900">{currentDistrict.agroZones.join(", ")}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Elevation:{" "}
                <strong className="text-slate-900">
                  {formatNumberIntl(currentDistrict.elevationMeters, language, 0)} m
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Climate: <strong className="text-slate-900">{currentDistrict.climateZone}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Soil: <strong className="text-slate-900">{currentDistrict.primarySoilTypes[0]}</strong>
              </span>
            </div>
          )}
        </Card>

        {evalError ? (
          <ErrorState
            message={evalError}
            onRetry={() => void runEvaluation(selectedDistrictId)}
            retryLabel={t.common.retry}
          />
        ) : evalLoading || refLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {Array.from({ length: 3 }).map((_, idx) => (
              <Card key={idx} className="space-y-3">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-16 w-full" />
              </Card>
            ))}
          </div>
        ) : recommendations.length === 0 ? (
          <EmptyState
            title={t.cropRec.resultsTitle}
            description={t.cropRec.subtitle}
            action={
              <Link href="/login" className="btn-primary text-xs">
                {t.auth.signInTab}
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {recommendations.slice(0, 6).map((item) => {
              const badgeStyle =
                item.suitabilityStatus === "Highly Suitable"
                  ? "bg-emerald-50 text-emerald-700"
                  : item.suitabilityStatus === "Suitable"
                    ? "bg-slate-100 text-slate-700"
                    : item.suitabilityStatus === "Conditionally Suitable"
                      ? "bg-amber-50 text-amber-700"
                      : "bg-red-50 text-red-700";

              return (
                <Card key={item.crop.id} className="flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-semibold text-base text-slate-900">{item.crop.name}</h3>
                        <p className="text-xs text-slate-600">
                          {item.crop.sinhalaName} · {item.crop.tamilName}
                        </p>
                      </div>
                      <span className={`badge shrink-0 ${badgeStyle}`}>
                        {item.suitabilityScore === null
                          ? t.common.unverified
                          : `${formatNumberIntl(item.suitabilityScore, language, 0)}/100`}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      <span className="badge bg-slate-100 text-slate-700">{item.suitabilityStatus}</span>
                      {item.oversupplyRisk && (
                        <span className="badge bg-red-50 text-red-700">
                          <AlertTriangle className="w-3 h-3" aria-hidden="true" />
                          {t.cropRec.oversupplyWarning}
                        </span>
                      )}
                      <SourceBadge
                        source={item.source}
                        asOfDate={item.asOfDate}
                        verified={item.verified}
                        locale={locale}
                      />
                    </div>

                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {item.explanation}
                    </p>

                    <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-100 text-xs">
                      <div>
                        <span className="text-slate-500 block">Duration</span>
                        <span className="font-medium text-slate-900">{item.cultivationDurationDays}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">{t.cropRec.waterSource}</span>
                        <span className="font-medium text-slate-900">{item.waterRequirement}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">{t.cropRec.expectedHarvest}</span>
                        <span className="font-medium text-slate-900">
                          {item.estimatedHarvestKg === null
                            ? t.common.unverified
                            : formatKgIntl(item.estimatedHarvestKg, language)}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">{t.cropRec.expectedPrice}</span>
                        <span className="font-medium text-slate-900">
                          {item.expectedMarketPriceLKR === null
                            ? t.common.unverified
                            : `${formatLkrIntl(item.expectedMarketPriceLKR, language)}/kg`}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 space-y-1.5">
                    <div className="flex justify-between text-xs text-slate-600">
                      <span>{t.cropRec.suitabilityScore}</span>
                      <span className="font-medium text-slate-900">
                        {item.suitabilityScore === null
                          ? t.common.unverified
                          : `${formatNumberIntl(item.suitabilityScore, language, 0)}%`}
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-600 rounded-full"
                        style={{ width: `${item.suitabilityScore ?? 0}%` }}
                      />
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
