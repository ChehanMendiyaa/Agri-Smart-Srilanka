"use client";

import React, { useState } from "react";
import { VERIFIED_DISEASE_DATABASE } from "@/lib/data/demoDiseaseKnowledge";
import Link from "next/link";
import { Bug, UploadCloud, AlertTriangle } from "lucide-react";

export function DiseaseDetectionDemo() {
  const [selectedPresetIndex, setSelectedPresetIndex] = useState(0);
  const [customImage, setCustomImage] = useState<string | null>(null);
  const [analysisMessage, setAnalysisMessage] = useState<string | null>(null);

  const activeSample = VERIFIED_DISEASE_DATABASE[selectedPresetIndex] || VERIFIED_DISEASE_DATABASE[0];

  const handleRunDiagnosis = async () => {
    setAnalysisMessage("Public preview does not send images for analysis. Sign in to upload your own plant photo for preliminary screening.");
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 3 * 1024 * 1024) {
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
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="section-header">
          <h2 className="section-title">Crop health, with expert review</h2>
          <p className="section-subtitle">
            Prepare a clear plant photo for preliminary screening. A local agricultural officer should confirm suspected disease before treatment.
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
                    setAnalysisMessage(null);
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
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFileUpload} className="hidden" />
              </label>

              <button
                type="button"
                onClick={handleRunDiagnosis}
                className="btn-primary w-full"
              >
                Sign in to check a plant photo
              </button>
            </div>

            {/* Right Result */}
            <div className="lg:col-span-7">
              {analysisMessage ? (
                <div className="h-full min-h-[240px] flex flex-col items-center justify-center p-6 text-center rounded-lg border border-amber-200 bg-amber-50/70">
                  <AlertTriangle className="w-7 h-7 text-amber-600 mb-2" />
                  <p className="text-sm font-medium text-slate-800">Preview only</p>
                  <p className="text-xs text-slate-600 mt-1 max-w-sm">{analysisMessage}</p>
                  <Link href="/login" className="btn-primary mt-4">Go to sign in</Link>
                </div>
              ) : (
                <div className="h-full min-h-[240px] flex flex-col items-center justify-center p-6 text-center rounded-lg border border-dashed border-slate-200 bg-slate-50/50">
                  <Bug className="w-8 h-8 text-slate-300 mb-2" />
                  <p className="text-sm font-medium text-slate-700">Ready for Analysis</p>
                  <p className="text-xs text-slate-500 mt-1 max-w-xs">
                    Sample photos are illustrative only. Sign in to submit your own photo for preliminary image screening.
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
