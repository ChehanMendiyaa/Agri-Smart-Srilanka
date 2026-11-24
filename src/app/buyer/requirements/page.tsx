"use client";

import React, { useState } from "react";
import { DEMO_BUYER_REQUIREMENTS, BuyerRequirement } from "@/lib/data/demoFarms";
import { PlusCircle, Plus, Trash2, CheckCircle2 } from "lucide-react";
import { formatKg } from "@/lib/utils";

export default function BuyerRequirementsPage() {
  const [requirements, setRequirements] = useState(DEMO_BUYER_REQUIREMENTS);
  const [showModal, setShowModal] = useState(false);
  const [cropName, setCropName] = useState("Big Onion");
  const [quantity, setQuantity] = useState(10000);
  const [budget, setBudget] = useState(360);
  const [deadline, setDeadline] = useState("2026-12-30");
  const [specs, setSpecs] = useState("Grade A, dry cured, medium size");

  const handleAdd = () => {
    const item: BuyerRequirement = {
      id: `br-${Date.now()}`,
      buyerName: "Rohan Dissanayake",
      companyName: "Cargills Quality Agrifoods Ltd",
      buyerPhone: "+94 11 245 8890",
      cropId: "big-onion",
      cropName,
      targetQuantityKg: quantity,
      deliveryDeadline: deadline,
      preferredDistricts: ["Matale", "Anuradhapura"],
      maxBudgetPriceLKR: budget,
      qualityRequirement: specs,
      status: "Active Seeking",
    };
    setRequirements([item, ...requirements]);
    setShowModal(false);
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-amber-950 via-slate-900 to-amber-900 text-white rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-800/80 border border-amber-700 text-xs font-bold text-amber-200 mb-2">
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Corporate Procurement Postings</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            My Procurement Requirements
          </h1>
          <p className="text-amber-100 text-xs sm:text-sm mt-1 max-w-xl">
            Broadcast crop purchasing requirements to thousands of registered commercial farmers in matching districts.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="px-5 py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-md transition-all shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Post New Requirement</span>
        </button>
      </div>

      {/* List */}
      <div className="space-y-4">
        {requirements.map((req) => (
          <div
            key={req.id}
            className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-slate-900 text-base">{req.cropName}</span>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                  {req.status}
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Seeking: <strong>{formatKg(req.targetQuantityKg)}</strong> • Target Price: <strong className="text-emerald-800">Rs. {req.maxBudgetPriceLKR}/kg</strong>
              </p>
              <p className="text-xs text-slate-500">
                Specs: {req.qualityRequirement} • Deadline: {req.deliveryDeadline}
              </p>
            </div>

            <div className="shrink-0 flex items-center gap-2 text-xs">
              <span className="text-slate-500">Districts: {req.preferredDistricts.join(", ")}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Add Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-extrabold text-base text-slate-900">Post Crop Requirement</h3>
              <button
                onClick={() => setShowModal(false)}
                className="w-7 h-7 rounded-full bg-slate-100 text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Crop</label>
                <input
                  type="text"
                  value={cropName}
                  onChange={(e) => setCropName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Target Volume (kg)</label>
                <input
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(parseInt(e.target.value) || 1000)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Maximum Budget (Rs/kg)</label>
                <input
                  type="number"
                  value={budget}
                  onChange={(e) => setBudget(parseInt(e.target.value) || 100)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Delivery Deadline</label>
                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Quality Specifications</label>
                <textarea
                  rows={2}
                  value={specs}
                  onChange={(e) => setSpecs(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                onClick={handleAdd}
                className="px-4 py-2 rounded-xl bg-amber-800 hover:bg-amber-900 text-white font-bold text-xs"
              >
                Publish Requirement
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
