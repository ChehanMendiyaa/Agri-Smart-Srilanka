"use client";

import React, { useState } from "react";
import { DEMO_BUYER_REQUIREMENTS, BuyerRequirement } from "@/lib/data/demoFarms";
import { Plus, X } from "lucide-react";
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
    <div className="space-y-6">
      <div className="card border-l-4 border-l-amber-600 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Procurement Requirements
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Publish crop purchasing requirements to registered farmers in matching districts.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="btn bg-amber-600 hover:bg-amber-700 text-white px-4 py-2.5 text-xs sm:text-sm shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Post Requirement</span>
        </button>
      </div>

      <div className="space-y-3">
        {requirements.map((req) => (
          <div
            key={req.id}
            className="card flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-semibold text-base text-slate-900">{req.cropName}</h2>
                <span className="badge bg-emerald-50 text-emerald-700">{req.status}</span>
              </div>
              <p className="text-xs text-slate-600">
                Seeking <strong className="text-slate-900">{formatKg(req.targetQuantityKg)}</strong> · Max{" "}
                <strong className="text-emerald-700">Rs. {req.maxBudgetPriceLKR}/kg</strong>
              </p>
              <p className="text-xs text-slate-500">
                Specs: {req.qualityRequirement} · Deadline: {req.deliveryDeadline}
              </p>
            </div>

            <div className="text-xs text-slate-500 shrink-0">
              Districts: <strong className="text-slate-800">{req.preferredDistricts.join(", ")}</strong>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 max-w-md w-full p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-semibold text-base text-slate-900">Post Crop Requirement</h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="p-1 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="label">Crop</label>
                <input
                  type="text"
                  value={cropName}
                  onChange={(e) => setCropName(e.target.value)}
                  className="input"
                />
              </div>

              <div>
                <label className="label">Target Volume (kg)</label>
                <input
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(parseInt(e.target.value, 10) || 1000)}
                  className="input"
                />
              </div>

              <div>
                <label className="label">Max Budget (Rs/kg)</label>
                <input
                  type="number"
                  value={budget}
                  onChange={(e) => setBudget(parseInt(e.target.value, 10) || 100)}
                  className="input"
                />
              </div>

              <div>
                <label className="label">Delivery Deadline</label>
                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="input"
                />
              </div>

              <div>
                <label className="label">Quality Specifications</label>
                <textarea
                  rows={2}
                  value={specs}
                  onChange={(e) => setSpecs(e.target.value)}
                  className="input"
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">
                Cancel
              </button>
              <button
                type="button"
                onClick={handleAdd}
                className="btn bg-amber-600 hover:bg-amber-700 text-white px-4 py-2.5 text-sm"
              >
                Publish
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
