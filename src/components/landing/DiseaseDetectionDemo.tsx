"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import useSWR from "swr";
import { Bug, UploadCloud, AlertTriangle } from "lucide-react";
import { swrFetcher } from "@/lib/client/fetcher";
import { useLanguage } from "@/components/shared/LanguageContext";
import { Card, EmptyState, ErrorState, Skeleton, SourceBadge } from "@/components/ui";
import { getLocale } from "@/lib/shared/formatters";

interface PublicDiseaseSpecimen {
  id: string;
  cropId: string;
  cropName: string;
  diseaseName: string;
  sinhalaName: string;
  tamilName: string;
  severity: string;
  sampleImage: string | null;
  symptoms: string[];
  source: string;
  asOfDate: string | null;
}

interface PublicOverviewPayload {
  diseases: PublicDiseaseSpecimen[];
}

export function DiseaseDetectionDemo() {
  const { t, language } = useLanguage();
  const locale = getLocale(language);

  const { data, error, isLoading, mutate } = useSWR<PublicOverviewPayload>(
    "/api/public/overview",
    swrFetcher
  );

  const diseases = data?.diseases || [];
  const [selectedPresetIndex, setSelectedPresetIndex] = useState(0);
  const [customImage, setCustomImage] = useState<string | null>(null);
  const [analysisMessage, setAnalysisMessage] = useState<string | null>(null);

  const activeSample = diseases[selectedPresetIndex] || diseases[0] || null;
  const previewSrc = customImage || activeSample?.sampleImage || null;

  const handleRunDiagnosis = () => {
    setAnalysisMessage(
      "Public preview displays verified reference profiles only. Sign in to run AI leaf screening and persist field reports."
    );
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (
        !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
        file.size > 3 * 1024 * 1024
      ) {
        setAnalysisMessage("Choose a JPG, PNG or WebP photo smaller than 3 MB.");
        e.target.value = "";
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        setCustomImage(event.target?.result as string);
        setAnalysisMessage(null);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <section id="disease-ai" className="section bg-slate-50/50 border-b border-slate-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="section-header mb-0 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="section-title">{t.disease.title}</h2>
            <p className="section-subtitle">{t.disease.subtitle}</p>
          </div>
          {activeSample && (
            <SourceBadge
              source={activeSample.source}
              asOfDate={activeSample.asOfDate}
              locale={locale}
            />
          )}
        </div>

        {error ? (
          <ErrorState
            message={error.message}
            onRetry={() => void mutate()}
            retryLabel={t.common.retry}
          />
        ) : isLoading ? (
          <Card className="p-6 space-y-4">
            <Skeleton className="h-6 w-48" />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <Skeleton className="lg:col-span-5 h-60 w-full" />
              <Skeleton className="lg:col-span-7 h-60 w-full" />
            </div>
          </Card>
        ) : diseases.length === 0 ? (
          <EmptyState title={t.disease.title} description={t.disease.subtitle} />
        ) : (
          <Card className="p-5 sm:p-6 space-y-6">
            <div>
              <span className="label">{t.disease.selectCrop}</span>
              <div className="flex flex-wrap gap-2">
                {diseases.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSelectedPresetIndex(idx);
                      setCustomImage(null);
                      setAnalysisMessage(null);
                    }}
                    className={`min-h-[44px] sm:min-h-0 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      selectedPresetIndex === idx && !customImage
                        ? "bg-emerald-600 text-white border-emerald-600"
                        : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    {item.diseaseName} ({item.cropName})
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 space-y-3">
                <div className="relative rounded-lg overflow-hidden aspect-[4/3] bg-slate-100 border border-slate-200 flex items-center justify-center">
                  {previewSrc ? (
                    <Image
                      src={previewSrc}
                      alt={activeSample?.diseaseName || "Plant specimen"}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-2 text-slate-500 p-4 text-center">
                      <Bug className="w-8 h-8" aria-hidden="true" />
                      <span className="text-xs font-medium">
                        {activeSample?.cropName} · {activeSample?.diseaseName}
                      </span>
                    </div>
                  )}
                </div>

                <label className="flex items-center justify-center gap-2 w-full min-h-[44px] py-2.5 px-4 rounded-lg border border-dashed border-slate-300 hover:border-emerald-500 bg-slate-50 cursor-pointer text-xs font-medium text-slate-700 transition-colors">
                  <UploadCloud className="w-4 h-4 text-slate-500" aria-hidden="true" />
                  <span>{t.disease.uploadPhoto}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>

                <button type="button" onClick={handleRunDiagnosis} className="btn-primary w-full">
                  {t.disease.analyzeBtn}
                </button>
              </div>

              <div className="lg:col-span-7 space-y-4">
                {analysisMessage ? (
                  <div className="min-h-[240px] flex flex-col items-center justify-center p-6 text-center rounded-lg border border-amber-200 bg-amber-50/70">
                    <AlertTriangle className="w-7 h-7 text-amber-600 mb-2" aria-hidden="true" />
                    <p className="text-sm font-medium text-slate-900">{t.disease.diagnosisResult}</p>
                    <p className="text-xs text-slate-700 mt-1 max-w-sm">{analysisMessage}</p>
                    <div className="flex flex-wrap gap-2 justify-center mt-4">
                      <Link href="/login" className="btn-primary">
                        {t.auth.signInTab}
                      </Link>
                      <Link href="/login?mode=register" className="btn-secondary">
                        {t.auth.registerTab}
                      </Link>
                    </div>
                  </div>
                ) : activeSample ? (
                  <div className="p-5 rounded-lg border border-slate-200 bg-slate-50/60 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-semibold text-slate-900">
                          {activeSample.diseaseName}
                        </h3>
                        <p className="text-xs text-slate-600">
                          {activeSample.sinhalaName} · {activeSample.tamilName}
                        </p>
                      </div>
                      <span className="badge bg-amber-50 text-amber-800">{activeSample.severity}</span>
                    </div>
                    <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-4">
                      {activeSample.symptoms.slice(0, 3).map((sym, i) => (
                        <li key={i}>{sym}</li>
                      ))}
                    </ul>
                    <p className="text-xs text-slate-600 pt-2 border-t border-slate-200">
                      {t.disease.officerAdvice}
                    </p>
                  </div>
                ) : null}
              </div>
            </div>
          </Card>
        )}
      </div>
    </section>
  );
}
