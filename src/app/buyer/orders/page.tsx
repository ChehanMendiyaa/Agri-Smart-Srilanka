"use client";

import React from "react";
import { FileText } from "lucide-react";
import { formatCurrencyLKR, formatKg } from "@/lib/utils";

const ORDERS = [
  {
    id: "ord-8801",
    farmerName: "K. B. Gamini Jayasinghe",
    farmName: "Pidurutalagala Highland Organic Agro",
    district: "Nuwara Eliya",
    crop: "Carrot (New Kuroda)",
    quantityKg: 8500,
    agreedPricePerKg: 145,
    totalValueLKR: 1232500,
    deliveryDate: "2026-12-15",
    status: "Confirmed (Advance Paid)",
    grade: "Grade A",
  },
  {
    id: "ord-8802",
    farmerName: "W. A. Chandrasena",
    farmName: "Welimada Terrace Vegetable Farm",
    district: "Badulla",
    crop: "Pole Beans",
    quantityKg: 3200,
    agreedPricePerKg: 370,
    totalValueLKR: 1184000,
    deliveryDate: "2026-12-18",
    status: "In Transit to Dambulla Hub",
    grade: "Grade A",
  },
  {
    id: "ord-8803",
    farmerName: "M. Bandara Senanayake",
    farmName: "Thisawewa Green Paddy Estate",
    district: "Anuradhapura",
    crop: "Paddy (Bg 352)",
    quantityKg: 12000,
    agreedPricePerKg: 115,
    totalValueLKR: 1380000,
    deliveryDate: "2027-01-20",
    status: "Scheduled Cutting",
    grade: "Grade A",
  },
];

export default function BuyerOrdersPage() {
  return (
    <div className="space-y-6">
      <div className="card border-l-4 border-l-amber-600">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Purchase Orders & Inquiries
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Track confirmed harvest contracts, collection schedules, and quality inspections.
        </p>
      </div>

      <div className="space-y-3">
        {ORDERS.map((ord) => (
          <div
            key={ord.id}
            className="card flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-medium text-slate-500">{ord.id}</span>
                <span className="badge bg-emerald-50 text-emerald-700">{ord.status}</span>
                <span className="text-xs text-slate-400">{ord.grade}</span>
              </div>

              <h2 className="text-base font-semibold text-slate-900">
                {ord.crop} · {formatKg(ord.quantityKg)}
              </h2>

              <p className="text-xs text-slate-600">
                Grower: <strong className="text-slate-800">{ord.farmerName}</strong> · {ord.farmName} ({ord.district})
              </p>

              <p className="text-xs text-slate-500">
                Delivery: <strong className="text-slate-700">{ord.deliveryDate}</strong> · Rs. {ord.agreedPricePerKg}/kg
              </p>
            </div>

            <div className="shrink-0 flex flex-row md:flex-col items-center md:items-end justify-between gap-2 pt-3 md:pt-0 border-t md:border-t-0 border-slate-100">
              <div className="text-left md:text-right">
                <span className="text-xs text-slate-400 block">Contract Value</span>
                <span className="text-lg font-bold text-emerald-700">
                  {formatCurrencyLKR(ord.totalValueLKR)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => alert(`Generating contract document for ${ord.id}...`)}
                className="btn-secondary text-xs py-2 px-3"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Contract</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
