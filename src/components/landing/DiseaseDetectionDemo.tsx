"use client";

import React, { useState } from "react";
import { VERIFIED_DISEASE_DATABASE } from "@/lib/data/demoDiseaseKnowledge";
import { analyzeCropDiseaseImage, DiseaseDiagnosisResponse } from "@/lib/intelligence/geminiAgriculturalService";
import { Bug, UploadCloud, CheckCircle2, AlertTriangle, ShieldCheck } from "lucide-react";

export function DiseaseDetectionDemo() {
  const [selectedPresetIndex, setSelectedPresetIndex] = useState(0);
  const [customImage, setCustomImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [diagnosis, setDiagnosis] = useState<DiseaseDiagnosisResponse | null>(null);

  const activeSample = VERIFIED_DISEASE_DATABASE[selectedPresetIndex] || VERIFIED_DISEASE_DATABASE[0];

  const handleRunDiagnosis = async () => {
    setIsAnalyzing(true);
    const result = await analyzeCropDiseaseImage(
      activeSample.cropName,
      customImage || activeSample.sampleImage,
      "Field sample tested via AgriSmart Visual Diagnostic Protocol"
    );
    setDiagnosis(result);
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
    <section id="disease-ai" className="section bg-slate-50/50 border-b border-slate-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="section-header">
          <h2 className="section-title">AI Crop Disease Detection</h2>
          <p className="section-subtitle">
            Powered by Google Gemini Vision and Sri Lanka DOA pathology archives to identify crop diseases and deliver verified treatments.
          </p>
        </div>

        <div className="card p-5 sm:p-6 space-y-6">
          {/* Specimen Selector */}
          <div>
            <span className="label">Field Specimen</span>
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
            {/* Left Image & Controls */}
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
                <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
              </label>

              <button
                type="button"
                onClick={handleRunDiagnosis}
                disabled={isAnalyzing}
                className="btn-primary w-full"
              >
                {isAnalyzing ? "Analyzing..." : "Run Disease Analysis"}
              </button>
            </div>

            {/* Right Result */}
            <div className="lg:col-span-7">
              {diagnosis ? (
                <div className="space-y-4">
                  <div className="p-4 rounded-lg bg-emerald-50/70 border border-emerald-200">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-emerald-700">
                        {diagnosis.pathogenType} Pathogen
                      </span>
                      <span className="badge bg-emerald-600 text-white">
                        {diagnosis.confidenceScore}% Confidence
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900 mt-1">
                      {diagnosis.diseaseName}
                    </h3>
                    <p className="text-xs text-slate-600">
                      {diagnosis.sinhalaName} · {diagnosis.tamilName}
                    </p>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold text-slate-900 mb-2">Observed Symptoms</h4>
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
                    <h4 className="text-xs font-semibold text-slate-900 flex items-center gap-1.5 mb-2">
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      <span>DOA Verified Treatments</span>
                    </h4>
                    <ul className="space-y-1.5 text-xs text-slate-600">
                      {diagnosis.verifiedTreatments.map((tr, i) => (
                        <li key={i} className="pl-2.5 border-l-2 border-emerald-500">
                          {tr}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-3 rounded-lg bg-amber-50/70 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <span>{diagnosis.uncertaintyWarning}</span>
                  </div>
                </div>
              ) : (
                <div className="h-full min-h-[240px] flex flex-col items-center justify-center p-6 text-center rounded-lg border border-dashed border-slate-200 bg-slate-50/50">
                  <Bug className="w-8 h-8 text-slate-300 mb-2" />
                  <p className="text-sm font-medium text-slate-700">Ready for Analysis</p>
                  <p className="text-xs text-slate-500 mt-1 max-w-xs">
                    Select a specimen or upload a leaf photo, then run analysis to view DOA-verified treatment guidance.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
