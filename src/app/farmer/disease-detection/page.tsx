"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import NextImage from "next/image";
import useSWR from "swr";
import {
  Bug,
  ShieldCheck,
  CheckCircle2,
  UploadCloud,
  History,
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
  CropImage,
} from "@/components/ui";

interface MyReportItem {
  _id: string;
  cropName: string;
  districtName: string;
  diseaseName: string;
  pathogenType: string;
  screeningScore: number;
  source: "ai" | "kb";
  createdAt: string;
  farmerConfirmed?: boolean;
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

  const myReports = data?.myReports || [];

  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [imageName, setImageName] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [diagnosis, setDiagnosis] = useState<DiseaseDiagnosisResponse | null>(null);
  const [requestFailed, setRequestFailed] = useState<string | null>(null);
  const [chatQuestion, setChatQuestion] = useState("");
  const [chatAnswer, setChatAnswer] = useState<string | null>(null);
  const [chatBusy, setChatBusy] = useState(false);
  const previousLanguage = useRef(language);
  const displayedSymptoms = diagnosis?.localizedSymptoms || [];

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      pushToast({ title: t.disease.invalidPhotoType, tone: "warning" });
      e.target.value = "";
      return;
    }
    try {
      const resized = await resizeImageToJpegDataUrl(file);
      if (resized.length > 2_200_000) {
        pushToast({ title: t.disease.photoTooLarge, tone: "warning" });
        return;
      }
      setImageDataUrl(resized);
      setImageName(file.name);
      setDiagnosis(null);
      setChatAnswer(null);
      setRequestFailed(null);
    } catch {
      pushToast({ title: t.disease.readPhotoFailed, tone: "danger" });
    }
  };

  const runDiagnosis = async () => {
    if (!imageDataUrl) {
      setRequestFailed(t.disease.autoDetect);
      return;
    }
    setAnalyzing(true);
    setRequestFailed(null);
    try {
      const res = await apiFetch<{ diagnosis: DiseaseDiagnosisResponse }>("/api/disease-detection", {
        method: "POST",
        body: JSON.stringify({
          imageBase64OrUrl: imageDataUrl,
          notes: notes.trim() || undefined,
          language,
        }),
      });
      setDiagnosis(res.diagnosis);
      setChatAnswer(null);
      await mutate();
      pushToast({
        title: res.diagnosis.isAIPowered
          ? t.disease.aiScreeningLogged
          : t.disease.offlineScreeningLogged,
        tone: res.diagnosis.aiExplanationFailed ? "warning" : "success",
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : t.disease.analysisFailed;
      setRequestFailed(msg);
      pushToast({ title: t.disease.diagnosisRequestFailed, description: msg, tone: "danger" });
    } finally {
      setAnalyzing(false);
    }
  };

  useEffect(() => {
    if (previousLanguage.current === language) return;
    previousLanguage.current = language;
    if (diagnosis && imageDataUrl) void runDiagnosis();
    // Re-run only when the selected language changes so the server generates the full result in that language.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language]);

  const confirmDiagnosis = async () => {
    if (!diagnosis?.reportId) return;
    try {
      await apiFetch("/api/disease-detection/confirm", { method: "POST", body: JSON.stringify({ reportId: diagnosis.reportId }) });
      setDiagnosis({ ...diagnosis, farmerConfirmed: true });
      await mutate();
    } catch (err) {
      pushToast({ title: err instanceof Error ? err.message : t.disease.confirmationFailed, tone: "danger" });
    }
  };

  const askQuestion = async () => {
    if (!diagnosis?.farmerConfirmed || !diagnosis.knowledgeEntryId || !diagnosis.reportId || !chatQuestion.trim()) return;
    setChatBusy(true);
    try {
      const result = await apiFetch<{ answer: string; evidence: string[] }>("/api/disease-detection/chat", { method: "POST", body: JSON.stringify({ reportId: diagnosis.reportId, knowledgeEntryId: diagnosis.knowledgeEntryId, question: chatQuestion.trim(), language }) });
      setChatAnswer(result.answer);
      setChatQuestion("");
    } catch (err) {
      setChatAnswer(err instanceof Error ? err.message : t.disease.aiUnavailableNote);
    } finally { setChatBusy(false); }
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
        <p className="text-sm text-slate-600">{t.disease.autoDetect}</p>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-3">
            <div className="rounded-lg overflow-hidden aspect-[4/3] bg-slate-50 border border-dashed border-slate-300 flex items-center justify-center p-4 text-center">
              {imageDataUrl ? (
                <div className="relative w-full h-full min-h-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imageDataUrl}
                    alt={`${t.disease.uploadPhoto}: ${imageName || ""}`}
                    className="w-full h-full object-cover rounded"
                  />
                  <div className="absolute inset-x-2 bottom-2 flex items-center justify-between gap-2 rounded-lg bg-slate-950/75 px-3 py-2 text-left text-white">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate">{imageName}</p>
                      <p className="text-2xs text-white/75 truncate">
                        {imageName}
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
                    {t.disease.autoDetect}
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
                : t.disease.analyzeBtn}
            </Button>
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
                <div className="p-4 rounded-lg bg-emerald-50/70 border border-emerald-200 space-y-3">
                  {imageDataUrl && (
                    <div className="relative aspect-[16/9] overflow-hidden rounded-lg bg-slate-100">
                      <NextImage
                        src={imageDataUrl}
                        alt={t.disease.uploadPhoto}
                        fill
                        unoptimized
                        className="object-contain"
                        sizes="(max-width: 1024px) 100vw, 60vw"
                      />
                    </div>
                  )}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <StatusPill status={diagnosis.provider === "gemini" ? t.disease.geminiProviderLabel : t.disease.groqProviderLabel} tone="info" />
                    <StatusPill
                      status={diagnosis.healthStatus === "healthy" ? t.disease.healthHealthy : diagnosis.healthStatus === "diseased" ? t.disease.healthDiseased : t.disease.healthUncertain}
                      tone={diagnosis.healthStatus === "healthy" ? "success" : diagnosis.healthStatus === "diseased" && !diagnosis.uncertain ? "warning" : "warning"}
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusPill
                      status={diagnosis.knowledgeMatchStatus === "available" ? t.disease.knowledgeAvailable : t.disease.knowledgeUnavailable}
                      tone={diagnosis.knowledgeMatchStatus === "available" ? "success" : "warning"}
                    />
                    <p className="text-xs text-slate-700">
                      {t.disease.modelName}: {diagnosis.modelName}
                    </p>
                  </div>
                  <p className="text-xs text-slate-600"><strong className="text-slate-800">{diagnosis.localizedCropName}</strong></p>
                  <h2 className="text-lg font-semibold text-slate-900" lang={language}>{diagnosis.localizedDiseaseName}</h2>
                  <p className="text-sm font-semibold text-slate-800">
                    {t.disease.screeningScoreLabel}: {diagnosis.screeningScore}%
                  </p>
                  <p className="text-xs font-medium text-amber-800">{t.disease.screeningNotice}</p>
                  {language === "en" && <div className="flex flex-wrap gap-2 text-xs text-slate-600"><span>EN: {diagnosis.diseaseName || t.disease.notVerified}</span><span>SI: {diagnosis.sinhalaName || t.disease.notVerified}</span><span>TA: {diagnosis.tamilName || t.disease.notVerified}</span></div>}
                  <SourceBadge
                    source={diagnosis.kbSource}
                    asOfDate={diagnosis.kbAsOfDate}
                    verified={Boolean(diagnosis.knowledgeEntryId)}
                  />
                </div>

                {language === "en" && diagnosis.topPredictions.length > 0 && (
                  <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-3">
                    <h3 className="text-sm font-semibold text-slate-900">{t.disease.topPredictions}</h3>
                    <ol className="space-y-3">
                      {diagnosis.topPredictions.map((item, index) => {
                        const score = item.screeningScore;
                        const label = `${item.cropName || t.disease.unknownCrop} · ${item.diseaseName}`;
                        return (
                          <li key={`${item.className}-${index}`} className="space-y-1">
                            <div className="flex items-start justify-between gap-3 text-xs">
                              <span className="text-slate-700">{label}</span>
                              <span className="shrink-0 font-semibold text-slate-900">{score}%</span>
                            </div>
                            <div
                              className="h-2 overflow-hidden rounded-full bg-slate-100"
                              role="progressbar"
                              aria-label={`${t.disease.screeningScoreLabel}: ${score}%`}
                              aria-valuemin={0}
                              aria-valuemax={100}
                              aria-valuenow={score}
                            >
                              <div className="h-full rounded-full bg-emerald-600" style={{ width: `${score}%` }} />
                            </div>
                          </li>
                        );
                      })}
                    </ol>
                  </div>
                )}

                {language !== "en" && !diagnosis.isAIPowered && (
                  <p className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs text-blue-900" role="note">
                    {t.disease.knowledgeBaseLanguageNote}
                  </p>
                )}
                {language !== "en" && diagnosis.knowledgeMatchStatus === "unavailable" && (
                  <p className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs text-blue-900" role="note">
                    {t.disease.modelNamesEnglishNote}
                  </p>
                )}

                {displayedSymptoms.length > 0 && (
                  <div>
                    <h3 className="text-xs font-semibold text-slate-900 mb-2">{t.disease.symptoms[0]}</h3>
                    <ul className="space-y-1.5 text-xs text-slate-700">
                      {displayedSymptoms.map((s, i) => (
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
                    <strong className="text-slate-800 block mb-0.5">
                      {diagnosis.provider === "gemini" ? t.disease.geminiProviderLabel : t.disease.groqProviderLabel}
                    </strong>
                    {diagnosis.localizedAiNotes}
                  </div>
                )}

                <section className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-4 space-y-3" aria-labelledby="disease-care-guidance">
                  <h3 id="disease-care-guidance" className="text-sm font-semibold text-slate-900">{t.disease.guidanceTitle}</h3>
                  <h4 className="text-xs font-semibold text-slate-800">{t.disease.treatmentStepsTitle}</h4>
                  <ol className="list-decimal pl-5 space-y-2 text-sm text-slate-800" lang={language}>
                  {diagnosis.localizedGuidanceVerified ? diagnosis.localizedTreatmentSteps.map((step, index) => <li key={`treatment-${index}`}>{step}</li>) : <li>{t.disease.guidanceUnavailableMessage}</li>}
                  </ol>
                  {diagnosis.localizedGuidanceVerified && diagnosis.localizedPreventionSteps.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-xs font-semibold text-slate-800">{t.disease.preventionStepsTitle}</h4>
                      <ol className="list-decimal pl-5 space-y-1.5 text-sm text-slate-800" lang={language}>
                        {diagnosis.localizedPreventionSteps.map((step, index) => <li key={`prevention-${index}`}>{step}</li>)}
                      </ol>
                    </div>
                  )}
                  {diagnosis.localizedGuidanceVerified && diagnosis.localizedGuidanceSourceUrl && (
                    <a className="inline-block text-xs font-medium text-emerald-800 underline" href={diagnosis.localizedGuidanceSourceUrl} target="_blank" rel="noreferrer">
                      {t.disease.verifiedSourceLink}
                    </a>
                  )}
                  {diagnosis.localizedGuidanceVerified && <p className="text-xs text-slate-600" lang={language}>{diagnosis.localizedOfficerContactAdvice}</p>}
                </section>

                {!diagnosis.farmerConfirmed ? <div className="p-4 rounded-lg bg-blue-50 border border-blue-200 space-y-3">
                  <p className="text-sm font-medium text-slate-800">{t.disease.confirmQuestion}</p>
                  <div className="flex flex-wrap gap-2"><Button disabled={diagnosis.uncertain} onClick={confirmDiagnosis}>{t.disease.confirmYes}</Button><Button variant="secondary" onClick={() => { setDiagnosis(null); setImageDataUrl(null); setImageName(null); }}>{t.disease.confirmNo}</Button></div>
                  {diagnosis.uncertain && <p className="text-xs text-slate-600">{t.disease.adviceAfterConfirm}</p>}
                </div> : <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-sm font-medium">{t.disease.confirmed}</div>}

                {diagnosis.farmerConfirmed && diagnosis.knowledgeEntryId && <div className="p-4 rounded-lg border border-slate-200 space-y-3">
                  <h3 className="font-semibold text-sm">{t.disease.askDisease}</h3>
                  <div className="flex gap-2"><Textarea rows={2} value={chatQuestion} onChange={(e) => setChatQuestion(e.target.value)} placeholder={t.disease.askDisease} /><Button loading={chatBusy} onClick={askQuestion}>{t.disease.sendQuestion}</Button></div>
                  {chatAnswer && <div className="rounded-lg bg-slate-50 p-3 text-sm" lang={language}><p>{chatAnswer}</p></div>}
                </div>}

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
                className="group flex gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50/70 text-xs transition-colors hover:border-emerald-200 hover:bg-emerald-50/40"
              >
                <CropImage cropId={item.cropId} alt={item.cropName} className="h-12 w-12" />
                <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex items-start justify-between gap-2">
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
                  <span className="text-slate-500">{t.disease.screeningScoreLabel}: {h.screeningScore}%</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
