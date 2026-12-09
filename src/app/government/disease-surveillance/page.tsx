"use client";

import React, { useState } from "react";
import Link from "next/link";
import useSWR from "swr";
import { Download, BellRing, Bug, ExternalLink } from "lucide-react";
import { swrFetcher } from "@/lib/client/fetcher";
import { downloadCsv } from "@/lib/client/csv";
import { SriLankaMap } from "@/components/maps/SriLankaMap";
import {
  Button,
  Card,
  PageHeader,
  StatusPill,
  Field,
  Select,
  EmptyState,
  ErrorState,
  Skeleton,
} from "@/components/ui";

interface ClusterItem {
  districtId: string;
  districtName: string;
  cropId: string;
  cropName: string;
  diseaseName: string;
  pathogenType: string;
  count: number;
  isCluster: boolean;
  severity: string;
  latestReportAt: string;
  avgScreeningScore: number;
}

interface RiskIndexItem {
  districtId: string;
  districtName: string;
  cropId: string;
  cropName: string;
  diseaseRuleId: string;
  diseaseName: string;
  pathogenType: string;
  riskScore: number;
  riskLevel: "Low" | "Moderate" | "High";
  drivers: string[];
  validationStatus: string;
  citationTitle: string;
  citationUrl: string;
}

export default function DiseaseSurveillancePage() {
  const [days, setDays] = useState("");
  const [threshold, setThreshold] = useState("");

  const { data, error, isLoading, mutate } = useSWR<{
    totalReports: number;
    note: string;
    clusters: ClusterItem[];
  }>(days && threshold ? `/api/disease-reports?days=${days}&threshold=${threshold}` : null, swrFetcher);

  const { data: riskData } = useSWR<{ items: RiskIndexItem[] }>(
    "/api/disease-risk",
    swrFetcher
  );

  const clusters = data?.clusters || [];
  const highOrModRisks = (riskData?.items || []).filter((r) => r.riskLevel !== "Low");

  const handleExport = () => {
    downloadCsv(
      `agrismart-disease-surveillance-${new Date().toISOString().slice(0, 10)}.csv`,
      ["District", "Crop", "Disease", "Pathogen", "Reports", "Cluster", "Avg Screening Score", "Latest"],
      clusters.map((c) => [
        c.districtName,
        c.cropName,
        c.diseaseName,
        c.pathogenType,
        c.count,
        c.isCluster ? "Yes" : "No",
        c.avgScreeningScore,
        c.latestReportAt,
      ])
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Disease Risk & Field Surveillance"
        description={
          data?.note ||
          "Separates weather-driven DOA risk indices (Part A) from app user-submitted leaf report clusters (Part C)."
        }
        badge={
          <StatusPill
            status={`User report sample: ${data?.totalReports ?? 0} reports (non-census)`}
            tone={clusters.some((c) => c.isCluster) ? "danger" : "info"}
          />
        }
        actions={
          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              onClick={handleExport}
              disabled={clusters.length === 0}
              leftIcon={<Download className="w-4 h-4" aria-hidden="true" />}
            >
              Export CSV
            </Button>
            <Link href="/government/reports" className="btn-primary text-xs">
              <BellRing className="w-4 h-4" aria-hidden="true" />
              <span>Broadcast Directive</span>
            </Link>
          </div>
        }
      />

      {/* Part A: Rule-Based Weather Disease Risk Index */}
      <Card className="space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h2 className="font-semibold text-base text-slate-900 flex items-center gap-2">
              <Bug className="w-4 h-4 text-emerald-600" aria-hidden="true" />
              <span>Part A — Weather-Driven Crop Disease Risk Index</span>
            </h2>
            <p className="text-xs text-slate-500">
              Computed from Open-Meteo district weather &amp; cited DOA/RRDI pathology rules. Rule-based, not statistically validated.
            </p>
          </div>
          <StatusPill
            status={`${highOrModRisks.length} Elevated District Risks`}
            tone={highOrModRisks.some((r) => r.riskLevel === "High") ? "danger" : "warning"}
          />
        </div>

        {highOrModRisks.length === 0 ? (
          <div className="text-xs text-slate-500">
            No elevated Moderate/High weather disease risk alerts across districts.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {highOrModRisks.slice(0, 9).map((r) => (
              <div
                key={`${r.districtId}-${r.diseaseRuleId}`}
                className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/70 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-xs text-slate-900">
                    {r.districtName} · {r.diseaseName}
                  </span>
                  <StatusPill
                    status={`${r.riskLevel} (${r.riskScore})`}
                    tone={r.riskLevel === "High" ? "danger" : "warning"}
                  />
                </div>
                <div className="text-xs text-slate-600">
                  {r.cropName} ({r.pathogenType})
                </div>
                <p className="text-2xs text-slate-500 line-clamp-2">{r.drivers.join(" · ")}</p>
                <a
                  href={r.citationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-2xs text-emerald-700 hover:underline"
                >
                  <span>{r.citationTitle}</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Part C: User-Submitted Field Reports */}
      <Card className="space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h2 className="font-semibold text-base text-slate-900">
              Part C — Observed App User Reports (Not a National Census)
            </h2>
            <p className="text-xs text-slate-500">
              Aggregated solely from farmer-submitted DiseaseReport scans ({data?.totalReports ?? 0} reports in selected window).
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Rolling Window" htmlFor="ds-days">
            <Select id="ds-days" value={days} onChange={(e) => setDays(e.target.value)}>
              <option value="">Select a rolling window</option>
              <option value="7">Last 7 days</option>
              <option value="14">Last 14 days</option>
              <option value="30">Last 30 days</option>
            </Select>
          </Field>
          <Field label="Cluster Alert Threshold" htmlFor="ds-thresh">
            <Select id="ds-thresh" value={threshold} onChange={(e) => setThreshold(e.target.value)}>
              <option value="">Select a threshold</option>
              <option value="2">2+ reports in district</option>
              <option value="3">3+ reports in district</option>
              <option value="5">5+ reports in district</option>
            </Select>
          </Field>
        </div>
      </Card>

      {isLoading ? (
        <Skeleton className="h-80 w-full rounded-xl" />
      ) : error ? (
        <ErrorState
          title="Unable to load surveillance clusters"
          message={error.message}
          onRetry={() => mutate()}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Card className="lg:col-span-7 space-y-3">
            <div>
              <h2 className="font-semibold text-base text-slate-900">District Surveillance Map</h2>
              <p className="text-xs text-slate-500">
                Reflects user-submitted diagnoses ({data?.totalReports ?? 0} reports in window), not a national census
              </p>
            </div>
            <SriLankaMap
              selectedDistrictId={clusters[0]?.districtId}
              className="h-[360px] w-full"
            />
          </Card>

          <div className="lg:col-span-5 space-y-3">
            <h2 className="font-semibold text-base text-slate-900">
              Reported Groups ({clusters.length})
            </h2>

            {clusters.length === 0 ? (
              <EmptyState
                title="No disease reports in window"
                description="When farmers submit leaf diagnoses, district clusters appear here automatically."
              />
            ) : (
              clusters.map((ob, idx) => (
                <Card key={idx} className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-semibold text-sm text-slate-900">{ob.diseaseName}</span>
                    <StatusPill
                      status={`${ob.count} cases · ${ob.severity}`}
                      tone={ob.isCluster ? "danger" : "warning"}
                    />
                  </div>
                  <div className="text-xs text-slate-600 space-y-0.5">
                    <div>
                      Crop: <strong className="text-slate-900">{ob.cropName}</strong> ({ob.pathogenType})
                    </div>
                    <div>
                      District: <strong className="text-slate-900">{ob.districtName}</strong>
                    </div>
                    <div className="text-slate-500">
                      Latest: {new Date(ob.latestReportAt).toLocaleString("en-LK")} · Avg screening score{" "}
                      {ob.avgScreeningScore}%
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
