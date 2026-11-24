"use client";

import React from "react";
import { ShoppingCart, CheckCircle, Clock, Truck, FileText } from "lucide-react";
import { formatCurrencyLKR, formatKg } from "@/lib/utils";

export default function BuyerOrdersPage() {
  const orders = [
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
      status: "In Transit to Keells Dambulla Hub",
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

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-amber-950 via-slate-900 to-amber-900 text-white rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-800/80 border border-amber-700 text-xs font-bold text-amber-200 mb-2">
            <ShoppingCart className="w-3.5 h-3.5" />
            <span>Forward Procurement Contracts</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Purchase Orders & Inquiries
          </h1>
          <p className="text-amber-100 text-xs sm:text-sm mt-1 max-w-xl">
            Track confirmed harvest forward purchases, farm-gate collection schedules, and quality grade inspections.
          </p>
        </div>
      </div>

      {/* Orders List */}
      <div className="space-y-4">
        {orders.map((ord) => (
          <div
            key={ord.id}
            className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6"
          >
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-slate-500">{ord.id}</span>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                  {ord.status}
                </span>
                <span className="text-xs text-slate-400">Grade: {ord.grade}</span>
              </div>

              <h3 className="text-lg font-black text-slate-900">
                {ord.crop} • {formatKg(ord.quantityKg)}
              </h3>

              <p className="text-xs text-slate-600">
                Grower: <strong>{ord.farmerName}</strong> • {ord.farmName} ({ord.district})
              </p>

              <div className="text-xs text-slate-500 pt-1">
                Delivery Schedule: <strong>{ord.deliveryDate}</strong> • Rate: Rs. {ord.agreedPricePerKg}/kg
              </div>
            </div>

            <div className="shrink-0 text-right space-y-2">
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Total Contract Value</span>
                <span className="text-xl font-black text-emerald-800">
                  {formatCurrencyLKR(ord.totalValueLKR)}
                </span>
              </div>
              <button
                onClick={() => alert(`Generating digital Bill of Lading and Goods Received Note for ${ord.id}...`)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-1.5 ml-auto"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Invoice / Contract</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
