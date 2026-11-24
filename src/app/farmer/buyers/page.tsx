"use client";

import React, { useState } from "react";
import { DEMO_BUYER_REQUIREMENTS, BuyerRequirement } from "@/lib/data/demoFarms";
import { Users, ShoppingBag, Phone, Building2, CheckCircle2, ArrowRight } from "lucide-react";
import { formatKg } from "@/lib/utils";

export default function FindBuyersPage() {
  const [requirements, setRequirements] = useState<BuyerRequirement[]>(DEMO_BUYER_REQUIREMENTS);
  const [contactSuccess, setContactSuccess] = useState<string | null>(null);

  const handleContact = (id: string, name: string) => {
    setContactSuccess(`Inquiry submitted to ${name}. Buyer procurement desk has been notified via AgriSmart Webhook.`);
    setTimeout(() => setContactSuccess(null), 4000);
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-emerald-900 to-emerald-800 text-white rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-800/80 border border-emerald-700 text-xs font-bold text-lime-300 mb-2">
            <Users className="w-3.5 h-3.5" />
            <span>Verified Commercial Off-Takers</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Find Commercial Buyers & Supermarkets
          </h1>
          <p className="text-emerald-100 text-xs sm:text-sm mt-1 max-w-xl">
            Bypass predatory middlemen. Connect directly with procurement managers at leading Sri Lankan supermarket chains, wholesale distributors, and food processors.
          </p>
        </div>
      </div>

      {contactSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-100 border border-emerald-300 text-emerald-900 text-xs font-bold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>{contactSuccess}</span>
        </div>
      )}

      {/* Buyer Requirements List */}
      <div className="space-y-4">
        {requirements.map((req) => (
          <div
            key={req.id}
            className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs hover:shadow-md transition-shadow flex flex-col md:flex-row md:items-center justify-between gap-6"
          >
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 font-extrabold text-[10px]">
                  {req.companyName}
                </span>
                <span className="text-xs text-slate-400">
                  Procurement Officer: {req.buyerName}
                </span>
              </div>

              <h3 className="text-lg font-black text-slate-900">
                Seeking {formatKg(req.targetQuantityKg)} of {req.cropName}
              </h3>

              <p className="text-xs text-slate-600 max-w-xl leading-relaxed">
                Requirement: {req.qualityRequirement}
              </p>

              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
                <span>Preferred: <strong>{req.preferredDistricts.join(", ")}</strong></span>
                <span>Max Budget: <strong className="text-emerald-800">Rs. {req.maxBudgetPriceLKR}/kg</strong></span>
                <span>Deadline: <strong>{req.deliveryDeadline}</strong></span>
              </div>
            </div>

            <div className="shrink-0 flex flex-col sm:flex-row md:flex-col gap-2">
              <button
                onClick={() => handleContact(req.id, req.companyName)}
                className="px-5 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs shadow-sm transition-all flex items-center justify-center gap-1.5"
              >
                <span>Submit Supply Offer</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <a
                href={`tel:${req.buyerPhone}`}
                className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 font-bold text-xs transition-colors flex items-center justify-center gap-1.5"
              >
                <Phone className="w-3.5 h-3.5 text-slate-500" />
                <span>Direct Hotline</span>
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
