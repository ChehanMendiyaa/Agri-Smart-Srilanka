"use client";

import React from "react";
import Link from "next/link";
import { User, Shield, ShoppingCart, Layers, ArrowRight, CheckCircle2 } from "lucide-react";
import { useLanguage } from "@/components/shared/LanguageContext";

const GROUPS = [
  {
    roleKey: "farmer",
    icon: User,
    iconStyle: "bg-emerald-50 text-emerald-600",
    href: "/farmer",
  },
  {
    roleKey: "government",
    icon: Shield,
    iconStyle: "bg-blue-50 text-blue-600",
    href: "/government",
  },
  {
    roleKey: "buyer",
    icon: ShoppingCart,
    iconStyle: "bg-amber-50 text-amber-600",
    href: "/buyer",
  },
  {
    roleKey: "admin",
    icon: Layers,
    iconStyle: "bg-violet-50 text-violet-600",
    href: "/admin",
  },
];

export function UserGroups() {
  const { t } = useLanguage();
  const groupCopy = [
    {
      role: t.roles.farmer,
      title: t.roles.farmer,
      description: t.roles.farmerDesc,
      cta: t.common.openDashboard,
      features: [t.portalNav["/farmer/my-farm"], t.portalNav["/farmer/crop-recommendations"], t.portalNav["/farmer/disease-detection"], t.portalNav["/farmer/market-prices"]],
    },
    {
      role: t.roles.government,
      title: t.roles.government,
      description: t.roles.governmentDesc,
      cta: t.common.openDashboard,
      features: [t.portalNav["/government/demand-forecasting"], t.portalNav["/government/climate"], t.portalNav["/government/disease-surveillance"], t.portalNav["/government/reports"]],
    },
    {
      role: t.roles.buyer,
      title: t.roles.buyer,
      description: t.roles.buyerDesc,
      cta: t.common.openDashboard,
      features: [t.portalNav["/buyer"], t.portalNav["/buyer/requirements"], t.portalNav["/buyer/orders"], t.markets.transportCalculator],
    },
    {
      role: t.roles.admin,
      title: t.roles.admin,
      description: t.roles.adminDesc,
      cta: t.common.openDashboard,
      features: [t.portalNav["/admin/datasets"], t.portalNav["/admin/users"], t.common.dataSources, t.common.portals],
    },
  ];
  return (
    <section id="stakeholders" className="section bg-slate-50/50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="section-header">
          <h2 className="section-title">{t.landing.stakeholdersTitle}</h2>
          <p className="section-subtitle">
            {t.landing.stakeholdersDescription}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {GROUPS.map((item, idx) => {
            const copy = groupCopy[idx];
            return (
            <div key={idx} className="card flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${item.iconStyle}`}>
                  <item.icon className="w-5 h-5" />
                </div>

                <div>
                  <span className="text-xs font-medium text-slate-400">{copy.role}</span>
                  <h3 className="text-base font-semibold text-slate-900 mt-0.5">{copy.title}</h3>
                </div>

                <p className="text-xs text-slate-500 leading-relaxed">{copy.description}</p>

                <ul className="space-y-1.5 pt-3 border-t border-slate-100">
                  {copy.features.map((feat, fIdx) => (
                    <li key={fIdx} className="flex items-start gap-2 text-xs text-slate-600">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link href={item.href} className="btn-secondary w-full text-xs">
                <span>{copy.cta}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
