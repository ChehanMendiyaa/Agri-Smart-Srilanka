"use client";

import React, { useState } from "react";
import { VERIFIED_DISEASE_DATABASE } from "@/lib/data/demoDiseaseKnowledge";
import type { DiseaseDiagnosisResponse } from "@/lib/intelligence/geminiAgriculturalService";
import {
  Bug,
  AlertTriangle,
  ShieldCheck,
  CheckCircle2,
  PhoneCall,
  UploadCloud,
  History,
} from "lucide-react";

export default function DiseaseDetectionPage() {
  const [selectedPresetIndex, setSelectedPresetIndex] = useState(0);
  const [customImage, setCustomImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [diagnosis, setDiagnosis] = useState<DiseaseDiagnosisResponse | null>(null);
  const [history, setHistory] = useState<DiseaseDiagnosisResponse[]>([]);

  const activeSample = VERIFIED_DISEASE_DATABASE[selectedPresetIndex] || VERIFIED_DISEASE_DATABASE[0];

  const handleRunDiagnosis = async () => {
    if (!customImage) {
      alert("Upload a JPG, PNG or WebP plant photo first. Sample images are not diagnosed.");
      return;
    }
    setIsAnalyzing(true);
    try {
      const response = await fetch("/api/disease-detection", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cropName: activeSample.cropName, imageBase64OrUrl: customImage }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Image analysis is unavailable.");
      const result = payload.diagnosis as DiseaseDiagnosisResponse;
      setDiagnosis(result);
      setHistory((prev) => [result, ...prev.slice(0, 5)]);
    } catch (error) {
      alert(error instanceof Error ? error.message : "Image analysis is unavailable.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        alert("Choose a JPG, PNG or WebP plant photo.");
        e.target.value = "";
        return;
      }
      if (file.size > 3 * 1024 * 1024) {
        alert("The photo must be smaller than 3 MB for this demo service.");
        e.target.value = "";
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        setCustomImage(event.target?.result as string);
        setDiagnosis(null);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-6">
      <div className="card border-l-4 border-l-emerald-600">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          AI Crop Disease Detection
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Preliminary image screening is advisory only. Upload your own plant photo; consult an agricultural officer before treatment.
        </p>
      </div>

      <div className="card p-5 sm:p-6 space-y-6">
        <div>
          <span className="label">Select Specimen or Upload Leaf Image</span>
          <div className="flex flex-wrap gap-2">
            {VERIFIED_DISEASE_DATABASE.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelectedPresetIndex(idx);
                  setCustomImage(null);
                  setDiagnosis(null);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  selectedPresetIndex === idx && !customImage
                    ? "bg-emerald-600 text-white border-emerald-600"
                    : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                }`}
              >
                {item.diseaseName.split(" ")[0]} ({item.cropName.split(" ")[0]})
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-3">
            <div className="relative rounded-lg overflow-hidden aspect-[4/3] bg-slate-100 border border-slate-200">
              <img
                src={customImage || activeSample.sampleImage}
                alt={activeSample.diseaseName}
                className="w-full h-full object-cover"
              />
            </div>

            <label className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-lg border border-dashed border-slate-300 hover:border-emerald-500 bg-slate-50 cursor-pointer text-xs font-medium text-slate-700 transition-colors">
              <UploadCloud className="w-4 h-4 text-slate-500" />
              <span>Upload Leaf Photo</span>
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFileUpload} className="hidden" />
            </label>

            <button
              type="button"
              onClick={handleRunDiagnosis}
              disabled={isAnalyzing}
              className="btn-primary w-full"
            >
              {isAnalyzing ? "Analyzing..." : "Diagnose Plant Disease"}
            </button>
          </div>

          <div className="lg:col-span-7">
            {diagnosis ? (
              <div className="space-y-4">
                <div className="p-4 rounded-lg bg-emerald-50/70 border border-emerald-200">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-emerald-700">
                      {diagnosis.pathogenType} Pathogen
                    </span>
                    <span className="badge bg-emerald-600 text-white">
                      {diagnosis.confidenceScore > 0 ? `${diagnosis.confidenceScore}% preliminary` : "Unable to confirm"}
                    </span>
                  </div>
                  <h2 className="text-lg font-semibold text-slate-900 mt-1">
                    {diagnosis.diseaseName}
                  </h2>
                  <p className="text-xs text-slate-600">
                    {diagnosis.sinhalaName} · {diagnosis.tamilName}
                  </p>
                </div>

                <div>
                  <h3 className="text-xs font-semibold text-slate-900 mb-2">Observed Symptoms</h3>
                  <ul className="space-y-1.5 text-xs text-slate-600">
                    {diagnosis.symptoms.map((s, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-lg bg-slate-50 border border-slate-200/80">
                  <h3 className="text-xs font-semibold text-slate-900 flex items-center gap-1.5 mb-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>Treatment guidance</span>
                  </h3>
                  <ul className="space-y-1.5 text-xs text-slate-600">
                    {diagnosis.verifiedTreatments.map((tr, i) => (
                      <li key={i} className="pl-2.5 border-l-2 border-emerald-500">
                        {tr}
                      </li>
                    ))}
                  </ul>
                  {diagnosis.verifiedTreatments.length === 0 && (
                    <p className="text-xs text-slate-600">No treatment is shown. Ask an agricultural officer to confirm the cause and current approved options.</p>
                  )}
                </div>

                <div className="p-3.5 rounded-lg bg-amber-50/70 border border-amber-200 text-xs text-amber-900 space-y-1.5">
                  <div className="flex items-center gap-1.5 font-medium">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>Advisory</span>
                  </div>
                  <p>{diagnosis.uncertaintyWarning}</p>
                  <div className="flex items-center gap-1.5 text-emerald-800 font-medium pt-1">
                    <PhoneCall className="w-3.5 h-3.5 shrink-0" />
                    <span>{diagnosis.officerContactAdvice}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-full min-h-[240px] flex flex-col items-center justify-center p-6 text-center rounded-lg border border-dashed border-slate-200 bg-slate-50/50">
                <Bug className="w-8 h-8 text-slate-300 mb-2" />
                <p className="text-sm font-medium text-slate-700">Select or Upload a Leaf</p>
                <p className="text-xs text-slate-500 mt-1 max-w-xs">
                  Run disease diagnosis to inspect symptoms and view verified treatment protocols.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {history.length > 0 && (
        <div className="card space-y-3">
          <div className="flex items-center gap-2 font-semibold text-sm text-slate-900">
            <History className="w-4 h-4 text-emerald-600" />
            <span>Recent Diagnosis History</span>
          </div>
          <div className="divide-y divide-slate-100">
            {history.map((h, i) => (
              <div key={i} className="py-2.5 flex items-center justify-between text-xs">
                <div>
                  <span className="font-medium text-slate-900">{h.diseaseName}</span>
                  <span className="text-slate-500 ml-2">({h.cropName})</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-slate-400">{new Date(h.analysisDate).toLocaleTimeString()}</span>
                  <span className="badge bg-emerald-50 text-emerald-700">
                    {h.confidenceScore}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
