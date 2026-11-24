"use client";

import React from "react";
import Link from "next/link";
import { User, Shield, ShoppingCart, Layers, ArrowRight, CheckCircle2 } from "lucide-react";

const GROUPS = [
  {
    role: "Farmer",
    title: "Farmers & Growers",
    description: "Precision crop selection, disease detection, live market prices, and direct buyer access.",
    icon: User,
    iconStyle: "bg-emerald-50 text-emerald-600",
    href: "/farmer",
    cta: "Open Farmer Portal",
    features: [
      "OpenStreetMap farm registration",
      "Maha & Yala suitability scoring",
      "AI leaf disease diagnosis",
      "Economic centre price tracking",
    ],
  },
  {
    role: "Government",
    title: "DOA & Agrarian Officers",
    description: "District-level visibility on crop supply, shortages, disease surveillance, and weather alerts.",
    icon: Shield,
    iconStyle: "bg-blue-50 text-blue-600",
    href: "/government",
    cta: "Open Government Portal",
    features: [
      "Supply vs demand forecasting",
      "25-district GIS agriculture map",
      "Glut & food waste prevention",
      "Regional outbreak surveillance",
    ],
  },
  {
    role: "Buyer",
    title: "Commercial Buyers",
    description: "Source verified harvests directly from farmers with forward contracts and transport estimates.",
    icon: ShoppingCart,
    iconStyle: "bg-amber-50 text-amber-600",
    href: "/buyer",
    cta: "Open Buyer Hub",
    features: [
      "Browse upcoming harvests",
      "Publish procurement needs",
      "Direct farmgate inquiries",
      "Transport cost estimation",
    ],
  },
  {
    role: "Admin",
    title: "System Administrators",
    description: "Manage national crop rules, agro-ecological datasets, user permissions, and system health.",
    icon: Layers,
    iconStyle: "bg-violet-50 text-violet-600",
    href: "/admin",
    cta: "Open Admin Console",
    features: [
      "District & agro-zone datasets",
      "Crop suitability parameters",
      "Role-based user management",
      "API & webhook monitoring",
    ],
  },
];

export function UserGroups() {
  return (
    <section id="stakeholders" className="section bg-slate-50/50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="section-header">
          <h2 className="section-title">Built for Every Stakeholder</h2>
          <p className="section-subtitle">
            Dedicated portals tailored for farmers, agrarian officers, commercial buyers, and administrators.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {GROUPS.map((item, idx) => (
            <div key={idx} className="card flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${item.iconStyle}`}>
                  <item.icon className="w-5 h-5" />
                </div>

                <div>
                  <span className="text-xs font-medium text-slate-400">{item.role}</span>
                  <h3 className="text-base font-semibold text-slate-900 mt-0.5">{item.title}</h3>
                </div>

                <p className="text-xs text-slate-500 leading-relaxed">{item.description}</p>

                <ul className="space-y-1.5 pt-3 border-t border-slate-100">
                  {item.features.map((feat, fIdx) => (
                    <li key={fIdx} className="flex items-start gap-2 text-xs text-slate-600">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link href={item.href} className="btn-secondary w-full text-xs">
                <span>{item.cta}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
