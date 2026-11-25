"use client";

import React, { useState } from "react";
import Link from "next/link";
import useSWR from "swr";
import { Download, BellRing } from "lucide-react";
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
  avgConfidence: number;
}

export default function DiseaseSurveillancePage() {
  const [days, setDays] = useState("14");
  const [threshold, setThreshold] = useState("3");

  const { data, error, isLoading, mutate } = useSWR<{
    totalReports: number;
    note: string;
    clusters: ClusterItem[];
  }>(`/api/disease-reports?days=${days}&threshold=${threshold}`, swrFetcher);

  const clusters = data?.clusters || [];

  const handleExport = () => {
    downloadCsv(
      `agrismart-disease-surveillance-${new Date().toISOString().slice(0, 10)}.csv`,
      ["District", "Crop", "Disease", "Pathogen", "Reports", "Cluster", "Avg Confidence", "Latest"],
      clusters.map((c) => [
        c.districtName,
        c.cropName,
        c.diseaseName,
        c.pathogenType,
        c.count,
        c.isCluster ? "Yes" : "No",
        c.avgConfidence,
        c.latestReportAt,
      ])
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Disease Surveillance & Cluster Detection"
        description={
          data?.note || "Aggregated from submitted DiseaseReport records in MongoDB."
        }
        badge={
          <StatusPill
            status={`Sample size: ${data?.totalReports ?? 0} reports`}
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

      <Card className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Rolling Window" htmlFor="ds-days">
          <Select id="ds-days" value={days} onChange={(e) => setDays(e.target.value)}>
            <option value="7">Last 7 days</option>
            <option value="14">Last 14 days</option>
            <option value="30">Last 30 days</option>
          </Select>
        </Field>
        <Field label="Cluster Alert Threshold" htmlFor="ds-thresh">
          <Select id="ds-thresh" value={threshold} onChange={(e) => setThreshold(e.target.value)}>
            <option value="2">2+ reports in district</option>
            <option value="3">3+ reports in district</option>
            <option value="5">5+ reports in district</option>
          </Select>
        </Field>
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
                      Latest: {new Date(ob.latestReportAt).toLocaleString("en-LK")} · Avg confidence{" "}
                      {ob.avgConfidence}%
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
