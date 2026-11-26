"use client";

import React, { useEffect, useMemo, useState } from "react";
import useSWR from "swr";
import {
  Bug,
  AlertTriangle,
  ShieldCheck,
  CheckCircle2,
  PhoneCall,
  UploadCloud,
  History,
  RefreshCw,
  X,
} from "lucide-react";
import { apiFetch, swrFetcher } from "@/lib/client/fetcher";
import { useLanguage } from "@/components/shared/LanguageContext";
import { translatePageCopy } from "@/lib/i18n/pageCopy";
import type { DiseaseDiagnosisResponse, DiseaseKnowledgeDTO } from "@/lib/shared/diseaseTypes";
import {
  Button,
  Card,
  PageHeader,
  StatusPill,
  SourceBadge,
  Textarea,
  Skeleton,
  ErrorState,
  EmptyState,
  useToast,
} from "@/components/ui";

interface MyReportItem {
  _id: string;
  cropName: string;
  districtName: string;
  diseaseName: string;
  pathogenType: string;
  confidence: number;
  source: "ai" | "kb";
  createdAt: string;
}

interface SeasonalRiskItem {
  districtId: string;
  districtName: string;
  cropId: string;
  cropName: string;
  diseaseRuleId: string;
  diseaseName: string;
  riskScore: number;
  riskLevel: "Low" | "Moderate" | "High";
  drivers: string[];
  seasons: string[];
  growthStages: string[];
  validationStatus: string;
  citationTitle: string;
  citationUrl: string;
}

async function resizeImageToJpegDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      try {
        const maxDim = 1280;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Canvas unavailable");
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
        URL.revokeObjectURL(objectUrl);
        resolve(dataUrl);
      } catch (err) {
        URL.revokeObjectURL(objectUrl);
        reject(err);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Could not decode uploaded image."));
    };
    img.src = objectUrl;
  });
}

export default function DiseaseDetectionPage() {
  const { language, t } = useLanguage();
  const { pushToast } = useToast();
  const { data, isLoading, error, mutate } = useSWR<{
    knowledge: DiseaseKnowledgeDTO[];
    myReports: MyReportItem[];
  }>("/api/disease-detection", swrFetcher);

  const { data: riskData } = useSWR<{ items: SeasonalRiskItem[] }>("/api/disease-risk", swrFetcher);
  const seasonalRisks = useMemo(() => (riskData?.items ?? []).slice(0, 6), [riskData?.items]);

  const knowledge = useMemo(() => data?.knowledge ?? [], [data?.knowledge]);
  const myReports = data?.myReports || [];

  const [selectedKbId, setSelectedKbId] = useState("");
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [imageName, setImageName] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [diagnosis, setDiagnosis] = useState<DiseaseDiagnosisResponse | null>(null);
  const [requestFailed, setRequestFailed] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedKbId && knowledge[0]?.id) {
      setSelectedKbId(knowledge[0].id);
    }
  }, [knowledge, selectedKbId]);

  const activeEntry = knowledge.find((k) => k.id === selectedKbId) || knowledge[0];

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      pushToast({ title: "Choose a JPG, PNG, or WebP leaf photo.", tone: "warning" });
      e.target.value = "";
      return;
    }
    try {
      const resized = await resizeImageToJpegDataUrl(file);
      if (resized.length > 2_200_000) {
        pushToast({ title: "Image remains too large after compression.", tone: "warning" });
        return;
      }
      setImageDataUrl(resized);
      setImageName(file.name);
      setDiagnosis(null);
      setRequestFailed(null);
    } catch {
      pushToast({ title: "Could not read image file.", tone: "danger" });
    }
  };

  const runDiagnosis = async () => {
    if (!activeEntry) return;
    setAnalyzing(true);
    setRequestFailed(null);
    try {
      const res = await apiFetch<{ diagnosis: DiseaseDiagnosisResponse }>("/api/disease-detection", {
        method: "POST",
        body: JSON.stringify({
          cropId: activeEntry.cropId,
          cropName: activeEntry.cropName,
          presetDiseaseId: activeEntry.id,
          imageBase64OrUrl: imageDataUrl || undefined,
          notes: notes.trim() || undefined,
          language,
        }),
      });
      setDiagnosis(res.diagnosis);
      await mutate();
      pushToast({
        title: res.diagnosis.isAIPowered
          ? "AI screening complete and logged"
          : "Offline KB screening logged",
        tone: res.diagnosis.aiFailed ? "warning" : "success",
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "AI analysis failed.";
      setRequestFailed(msg);
      pushToast({ title: "Diagnosis request failed", description: msg, tone: "danger" });
    } finally {
      setAnalyzing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-24 w-full rounded-xl" />
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    );
  }

  if (error) {
    return (
      <ErrorState
        title="Unable to load disease detection module"
        message={error.message}
        onRetry={() => mutate()}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader title={t.disease.title} description={t.disease.subtitle} />

      <Card className="space-y-6">
        <div className="space-y-2">
          <span className="text-xs font-semibold text-slate-700 block">
            {translatePageCopy(language, "Select Crop / Suspected Condition")}
          </span>
          <div className="flex flex-wrap gap-2">
            {knowledge.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelectedKbId(item.id);
                  setDiagnosis(null);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  selectedKbId === item.id
                    ? "bg-emerald-600 text-white border-emerald-600"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                }`}
              >
                {item.cropName.split(" ")[0]} · {item.diseaseName.split("(")[0].trim()}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-3">
            <div className="rounded-lg overflow-hidden aspect-[4/3] bg-slate-50 border border-dashed border-slate-300 flex items-center justify-center p-4 text-center">
              {imageDataUrl ? (
                <div className="relative w-full h-full min-h-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imageDataUrl}
                    alt={`${t.disease.uploadPhoto}: ${imageName || activeEntry?.cropName || ""}`}
                    className="w-full h-full object-cover rounded"
                  />
                  <div className="absolute inset-x-2 bottom-2 flex items-center justify-between gap-2 rounded-lg bg-slate-950/75 px-3 py-2 text-left text-white">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate">{imageName}</p>
                      <p className="text-2xs text-white/75 truncate">
                        {translatePageCopy(language, "Crop selected for screening")}: {activeEntry?.cropName || "—"}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setImageDataUrl(null);
                        setImageName(null);
                        setDiagnosis(null);
                        setRequestFailed(null);
                      }}
                      className="shrink-0 inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                      aria-label={translatePageCopy(language, "Remove selected leaf photo")}
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{translatePageCopy(language, "Remove photo")}</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-1.5 text-slate-500">
                  <UploadCloud className="w-8 h-8 mx-auto text-slate-400" aria-hidden="true" />
                  <p className="text-xs font-medium text-slate-700">
                    {translatePageCopy(language, "Upload a clear leaf photo (auto-resized to max 1280px JPEG)")}
                  </p>
                  <p className="text-2xs">
                    {translatePageCopy(language, "Or run without photo to consult the Offline Knowledge Base")}
                  </p>
                </div>
              )}
            </div>

            <label htmlFor="disease-leaf-photo" className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-lg border border-slate-300 hover:border-emerald-500 bg-white cursor-pointer text-xs font-medium text-slate-700 transition-colors focus-within:ring-2 focus-within:ring-ring">
              <UploadCloud className="w-4 h-4 text-slate-500" aria-hidden="true" />
              <span>
                {translatePageCopy(language, imageDataUrl ? "Replace Leaf Photo" : "Choose Leaf Photo (JPG/PNG/WebP)")}
              </span>
              <input
                id="disease-leaf-photo"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                onClick={(event) => { event.currentTarget.value = ""; }}
                className="hidden"
              />
            </label>

            <Textarea
              rows={2}
              placeholder={translatePageCopy(language, "Optional field notes (leaf spot age, weather, fertilizer history)...")}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />

            <Button className="w-full" loading={analyzing} onClick={runDiagnosis}>
              {analyzing
                ? t.disease.analyzing
                : translatePageCopy(language, imageDataUrl ? "Run AI Disease Screening" : "Lookup Offline Knowledge Base")}
            </Button>
            <p className="text-2xs text-slate-500" aria-live="polite">
              {activeEntry?.cropName ? `${translatePageCopy(language, "Crop selected for screening")}: ${activeEntry.cropName}` : ""}
            </p>
          </div>

          <div className="lg:col-span-7">
            {requestFailed ? (
              <ErrorState
                title="AI analysis failed"
                message={requestFailed}
                onRetry={runDiagnosis}
              />
            ) : diagnosis ? (
              <div className="space-y-4">
                {diagnosis.aiFailed && (
                  <div className="p-3 rounded-lg bg-status-warningBg border border-status-warningBorder text-status-warningFg text-xs flex items-center justify-between gap-2">
                    <span>AI analysis failed ({diagnosis.aiErrorMessage}). Showing Offline KB fallback.</span>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={runDiagnosis}
                      leftIcon={<RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />}
                    >
                      Retry AI
                    </Button>
                  </div>
                )}

                <div className="p-4 rounded-lg bg-emerald-50/70 border border-emerald-200 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <StatusPill
                      status={diagnosis.isAIPowered ? t.disease.aiMode : t.disease.offlineMode}
                      tone={diagnosis.isAIPowered ? "info" : "warning"}
                    />
                    <StatusPill
                      status={
                        diagnosis.uncertain
                          ? `${translatePageCopy(language, "Uncertain screening")} (${diagnosis.confidenceScore}%)`
                          : `${diagnosis.confidenceScore}% · ${translatePageCopy(language, "Likely screening match")}`
                      }
                      tone={diagnosis.uncertain ? "warning" : "success"}
                    />
                  </div>
                  {diagnosis.uncertain && (
                    <p className="rounded-lg border border-amber-300 bg-amber-100/70 px-3 py-2 text-xs font-semibold text-amber-950" role="status">
                      {translatePageCopy(language, "Possible result — not a confirmed diagnosis")}
                    </p>
                  )}
                  <p className="text-xs text-slate-600">
                    {translatePageCopy(language, "Crop selected for screening")}: <strong className="text-slate-800">{diagnosis.cropName}</strong>
                  </p>
                  <h2 className="text-lg font-semibold text-slate-900">{diagnosis.diseaseName}</h2>
                  <p className="text-xs text-slate-600">
                    {diagnosis.sinhalaName} · {diagnosis.tamilName} · Pathogen: {diagnosis.pathogenType}
                  </p>
                  <SourceBadge
                    source={diagnosis.kbSource}
                    asOfDate={diagnosis.analysisDate}
                    verified={diagnosis.verifiedTreatments.length > 0}
                  />
                </div>

                {language !== "en" && !diagnosis.isAIPowered && (
                  <p className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs text-blue-900" role="note">
                    {t.disease.knowledgeBaseLanguageNote}
                  </p>
                )}

                {diagnosis.symptoms.length > 0 && (
                  <div>
                    <h3 className="text-xs font-semibold text-slate-900 mb-2">{t.disease.symptoms[0]}</h3>
                    <ul className="space-y-1.5 text-xs text-slate-700">
                      {diagnosis.symptoms.map((s, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {diagnosis.aiNotes && (
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600">
                    <strong className="text-slate-800 block mb-0.5">{translatePageCopy(language, "AI Screening Notes")}</strong>
                    {diagnosis.aiNotes}
                  </div>
                )}

                <div className="p-4 rounded-lg bg-slate-50 border border-slate-200/80 space-y-2">
                  <h3 className="text-xs font-semibold text-slate-900 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                      <span>{t.disease.treatments}</span>
                  </h3>
                  {diagnosis.verifiedTreatments.length > 0 ? (
                    <ul className="space-y-1.5 text-xs text-slate-700">
                      {diagnosis.verifiedTreatments.map((tr, i) => (
                        <li key={i} className="pl-2.5 border-l-2 border-emerald-500">
                          {tr}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-slate-600">
                      {translatePageCopy(language, "No verified treatment shown. Visit your Agrarian Service Centre before applying chemicals.")}
                    </p>
                  )}
                </div>

                <div className="p-3.5 rounded-lg bg-amber-50/70 border border-amber-200 text-xs text-amber-900 space-y-1.5">
                  <div className="flex items-center gap-1.5 font-medium">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
                    <span>Advisory</span>
                  </div>
                  <p>{diagnosis.uncertaintyWarning}</p>
                  <div className="flex items-center gap-1.5 text-emerald-900 font-medium pt-1">
                    <PhoneCall className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{diagnosis.officerContactAdvice}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-full min-h-[260px] flex flex-col items-center justify-center p-6 text-center rounded-lg border border-dashed border-slate-200 bg-slate-50/50">
                <Bug className="w-8 h-8 text-slate-300 mb-2" aria-hidden="true" />
                <p className="text-sm font-medium text-slate-700">{translatePageCopy(language, "Ready for Screening")}</p>
                <p className="text-xs text-slate-500 mt-1 max-w-xs">
                  {translatePageCopy(language, "Upload a leaf photograph for AI visual screening or query the verified offline knowledge base.")}
                </p>
              </div>
            )}
          </div>
        </div>
      </Card>

      <Card className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 font-semibold text-sm text-slate-900">
              <ShieldCheck className="w-4 h-4 text-emerald-600" aria-hidden="true" />
              <span>Part A · Seasonal & Weather Disease Risk Watch (DOA Rule Index)</span>
            </div>
            <p className="text-xs text-slate-500">
              Separate from Part B (AI leaf photo screening). Computed from Open-Meteo humidity/rainfall forecasts against cited DOA/RRDI/HORDI rules.
            </p>
          </div>
          <SourceBadge source="DOA / RRDI Rules (rule-based, not statistically validated)" verified={true} />
        </div>
        {seasonalRisks.length === 0 ? (
          <EmptyState
            title="No seasonal disease risk indices loaded"
            description="Run the disease risk pipeline to score weather against Department of Agriculture rules."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {seasonalRisks.map((item) => (
              <div
                key={`${item.districtId}-${item.diseaseRuleId}`}
                className="p-3 rounded-lg border border-slate-200 bg-slate-50/70 space-y-1.5 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-900">{item.diseaseName}</span>
                  <StatusPill
                    status={`${item.riskLevel} (${item.riskScore}%)`}
                    tone={item.riskLevel === "High" ? "danger" : item.riskLevel === "Moderate" ? "warning" : "info"}
                  />
                </div>
                <p className="text-slate-600">
                  {item.cropName} · {item.districtName}
                </p>
                <p className="text-2xs text-slate-500">{item.drivers.slice(0, 2).join("; ")}</p>
                <a
                  href={item.citationUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-block text-2xs text-emerald-700 hover:underline"
                >
                  {item.citationTitle}
                </a>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card className="space-y-3">
        <div className="flex items-center gap-2 font-semibold text-sm text-slate-900">
          <History className="w-4 h-4 text-emerald-600" aria-hidden="true" />
          <span>Part B / C · Logged Disease Reports ({myReports.length})</span>
        </div>

        {myReports.length === 0 ? (
          <EmptyState
            title="No logged reports yet"
            description="Submitted screenings are stored in DiseaseReport and feed government surveillance."
          />
        ) : (
          <div className="divide-y divide-slate-100">
            {myReports.map((h) => (
              <div key={h._id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                <div>
                  <span className="font-medium text-slate-900">{h.diseaseName}</span>
                  <span className="text-slate-500 ml-2">
                    ({h.cropName} · {h.districtName})
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <StatusPill status={h.source === "ai" ? "AI" : "KB"} tone={h.source === "ai" ? "info" : "warning"} />
                  <span className="text-slate-500">{h.confidence}%</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
