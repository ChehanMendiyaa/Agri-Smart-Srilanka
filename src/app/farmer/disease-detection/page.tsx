"use client";

import React, { useState } from "react";
import { VERIFIED_DISEASE_DATABASE, DiseaseKnowledgeEntry } from "@/lib/data/demoDiseaseKnowledge";
import { analyzeCropDiseaseImage, DiseaseDiagnosisResponse } from "@/lib/intelligence/geminiAgriculturalService";
import {
  Bug,
  Sparkles,
  AlertTriangle,
  ShieldCheck,
  CheckCircle2,
  PhoneCall,
  UploadCloud,
  History,
  Camera,
} from "lucide-react";
import { useLanguage } from "@/components/shared/LanguageContext";

export default function DiseaseDetectionPage() {
  const { language } = useLanguage();
  const [selectedPresetIndex, setSelectedPresetIndex] = useState(0);
  const [customImage, setCustomImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [diagnosis, setDiagnosis] = useState<DiseaseDiagnosisResponse | null>(null);
  const [history, setHistory] = useState<DiseaseDiagnosisResponse[]>([]);

  const activeSample = VERIFIED_DISEASE_DATABASE[selectedPresetIndex] || VERIFIED_DISEASE_DATABASE[0];

  const handleRunDiagnosis = async () => {
    setIsAnalyzing(true);
    const result = await analyzeCropDiseaseImage(
      activeSample.cropName,
      customImage || activeSample.sampleImage,
      "Field sample tested via AgriSmart Visual Diagnostic Protocol"
    );
    setDiagnosis(result);
    setHistory((prev) => [result, ...prev.slice(0, 5)]);
    setIsAnalyzing(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setCustomImage(event.target?.result as string);
        setDiagnosis(null);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-emerald-900 to-emerald-800 text-white rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-800/80 border border-emerald-700 text-xs font-bold text-lime-300 mb-2">
            <Bug className="w-3.5 h-3.5" />
            <span>Google Gemini Multimodal AI + DOA Pathology Standards</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            AI Crop Disease Detection & Treatment
          </h1>
          <p className="text-emerald-100 text-xs sm:text-sm mt-1 max-w-xl">
            Detect leaf anomalies, bacterial wilt, viral leaf curls, and fungal blights with clinical accuracy. Delivers authorized pesticide-free and chemical interventions.
          </p>
        </div>
      </div>

      {/* Main Diagnostic Workbench Card */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        {/* Sample Picker Pills */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
            Select Specimen from Field Reference Library or Upload Leaf Photo:
          </label>
          <div className="flex flex-wrap gap-2">
            {VERIFIED_DISEASE_DATABASE.map((item, idx) => (
              <button
                key={item.id}
                onClick={() => {
                  setSelectedPresetIndex(idx);
                  setCustomImage(null);
                  setDiagnosis(null);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all border ${
                  selectedPresetIndex === idx && !customImage
                    ? "bg-emerald-800 text-white border-emerald-800 shadow-sm"
                    : "bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200"
                }`}
              >
                🌿 {item.diseaseName.split(" ")[0]} ({item.cropName.split(" ")[0]})
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Image / Camera */}
          <div className="lg:col-span-5 space-y-4">
            <div className="relative rounded-2xl overflow-hidden aspect-4/3 bg-slate-900 border border-slate-200 shadow-inner group">
              <img
                src={customImage || activeSample.sampleImage}
                alt={activeSample.diseaseName}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/20" />
              <div className="absolute bottom-3 left-3 right-3 bg-slate-950/80 backdrop-blur-md px-3 py-1.5 rounded-xl text-white text-xs flex items-center justify-between">
                <span>Crop: {activeSample.cropName}</span>
                <span className="text-[10px] text-emerald-400 font-mono">224x224 RGB</span>
              </div>
            </div>

            {/* Custom file upload */}
            <label className="flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl border-2 border-dashed border-slate-300 hover:border-emerald-500 bg-slate-50 hover:bg-emerald-50/50 cursor-pointer text-xs font-semibold text-slate-700 transition-colors">
              <UploadCloud className="w-4 h-4 text-emerald-600" />
              <span>Capture / Upload Fresh Leaf Photograph</span>
              <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
            </label>

            {/* Run Button */}
            <button
              onClick={handleRunDiagnosis}
              disabled={isAnalyzing}
              className="w-full py-3.5 px-6 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-70"
            >
              {isAnalyzing ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Processing Visual Pathology with Gemini...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-lime-300" />
                  <span>Diagnose Plant Disease</span>
                </>
              )}
            </button>
          </div>

          {/* Right: Diagnosis Details */}
          <div className="lg:col-span-7">
            {diagnosis ? (
              <div className="space-y-4 animate-in fade-in duration-200">
                <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                      {diagnosis.pathogenType} Pathogen Detected
                    </span>
                    <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-700 text-white">
                      {diagnosis.confidenceScore}% Confidence
                    </span>
                  </div>
                  <h3 className="text-xl font-black text-emerald-950 mt-1">
                    {diagnosis.diseaseName}
                  </h3>
                  <p className="text-xs text-emerald-800 font-medium">
                    {diagnosis.sinhalaName} • {diagnosis.tamilName}
                  </p>
                </div>

                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Pathological Symptoms Observed:
                  </h4>
                  <ul className="space-y-1.5 text-xs text-slate-700">
                    {diagnosis.symptoms.map((s, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-1.5 mb-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-700" />
                    <span>Department of Agriculture Verified Treatment Protocol:</span>
                  </h4>
                  <div className="space-y-2 text-xs text-slate-700">
                    {diagnosis.verifiedTreatments.map((tr, i) => (
                      <div key={i} className="pl-3 border-l-2 border-emerald-600">
                        {tr}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-amber-50 p-3.5 rounded-2xl border border-amber-200 text-xs text-amber-900 space-y-1.5">
                  <div className="flex items-center gap-1.5 font-bold">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                    <span>Safety Warning & Agrarian Service Verification</span>
                  </div>
                  <p className="text-[11px] text-amber-800 leading-relaxed">
                    {diagnosis.uncertaintyWarning}
                  </p>
                  <div className="pt-1 flex items-center gap-1.5 text-emerald-800 font-semibold text-[11px]">
                    <PhoneCall className="w-3.5 h-3.5 text-emerald-700" />
                    <span>{diagnosis.officerContactAdvice}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center p-12 text-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/50">
                <Bug className="w-12 h-12 text-slate-300 mb-3" />
                <h4 className="font-bold text-slate-700 text-base">Select or Upload a Plant Leaf</h4>
                <p className="text-xs text-slate-500 max-w-sm mt-1">
                  Click <strong>"Diagnose Plant Disease"</strong> to inspect visual symptoms and generate verified recommendations.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Diagnosis History */}
      {history.length > 0 && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-slate-900 font-extrabold text-sm">
            <History className="w-4 h-4 text-emerald-700" />
            <span>Recent Farm Diagnosis History</span>
          </div>
          <div className="divide-y divide-slate-100">
            {history.map((h, i) => (
              <div key={i} className="py-2.5 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-slate-800">{h.diseaseName}</span>
                  <span className="text-slate-500 ml-2">({h.cropName})</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-slate-400">{new Date(h.analysisDate).toLocaleTimeString()}</span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                    {h.confidenceScore}% Conf.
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
