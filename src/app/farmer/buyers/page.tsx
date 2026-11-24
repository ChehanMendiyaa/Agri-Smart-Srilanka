"use client";

import React, { useState } from "react";
import { DEMO_BUYER_REQUIREMENTS, BuyerRequirement } from "@/lib/data/demoFarms";
import { Phone, CheckCircle2, ArrowRight } from "lucide-react";
import { formatKg } from "@/lib/utils";

export default function FindBuyersPage() {
  const [requirements] = useState<BuyerRequirement[]>(DEMO_BUYER_REQUIREMENTS);
  const [contactSuccess, setContactSuccess] = useState<string | null>(null);

  const handleContact = (name: string) => {
    setContactSuccess(`Supply offer submitted to ${name}.`);
    setTimeout(() => setContactSuccess(null), 4000);
  };

  return (
    <div className="space-y-6">
      <div className="card border-l-4 border-l-emerald-600">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Commercial Buyers
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Connect directly with verified supermarkets, wholesalers, and food processors.
        </p>
      </div>

      {contactSuccess && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{contactSuccess}</span>
        </div>
      )}

      <div className="space-y-4">
        {requirements.map((req) => (
          <div
            key={req.id}
            className="card flex flex-col md:flex-row md:items-center justify-between gap-5"
          >
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="badge bg-blue-50 text-blue-700">{req.companyName}</span>
                <span className="text-xs text-slate-500">Officer: {req.buyerName}</span>
              </div>

              <h2 className="text-base font-semibold text-slate-900">
                Seeking {formatKg(req.targetQuantityKg)} of {req.cropName}
              </h2>

              <p className="text-xs text-slate-600 max-w-xl leading-relaxed">
                {req.qualityRequirement}
              </p>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 pt-1">
                <span>
                  Districts: <strong className="text-slate-800">{req.preferredDistricts.join(", ")}</strong>
                </span>
                <span>
                  Budget: <strong className="text-emerald-700">Rs. {req.maxBudgetPriceLKR}/kg</strong>
                </span>
                <span>
                  Deadline: <strong className="text-slate-800">{req.deliveryDeadline}</strong>
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row md:flex-col gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleContact(req.companyName)}
                className="btn-primary text-xs"
              >
                <span>Submit Offer</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <a href={`tel:${req.buyerPhone}`} className="btn-secondary text-xs">
                <Phone className="w-3.5 h-3.5" />
                <span>Call Buyer</span>
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
