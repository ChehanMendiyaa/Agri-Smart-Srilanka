"use client";

import React from "react";
import Link from "next/link";
import { User, Shield, ShoppingCart, Layers, ArrowRight, Check } from "lucide-react";
import { useLanguage } from "@/components/shared/LanguageContext";
import { Reveal } from "./Reveal";

const GROUPS = [
  { icon: User, chip: "bg-emerald-50 text-emerald-700", bar: "bg-emerald-600", href: "/farmer" },
  { icon: Shield, chip: "bg-blue-50 text-blue-700", bar: "bg-blue-600", href: "/government" },
  { icon: ShoppingCart, chip: "bg-amber-50 text-amber-700", bar: "bg-amber-500", href: "/buyer" },
  { icon: Layers, chip: "bg-violet-50 text-violet-700", bar: "bg-violet-600", href: "/admin" },
];

export function UserGroups() {
  const { t } = useLanguage();
  const groupCopy = [
    {
      title: t.roles.farmer,
      description: t.roles.farmerDesc,
      features: [t.portalNav["/farmer/my-farm"], t.portalNav["/farmer/crop-recommendations"], t.portalNav["/farmer/disease-detection"], t.portalNav["/farmer/market-prices"]],
    },
    {
      title: t.roles.government,
      description: t.roles.governmentDesc,
      features: [t.portalNav["/government/demand-forecasting"], t.portalNav["/government/climate"], t.portalNav["/government/disease-surveillance"], t.portalNav["/government/reports"]],
    },
    {
      title: t.roles.buyer,
      description: t.roles.buyerDesc,
      features: [t.portalNav["/buyer"], t.portalNav["/buyer/requirements"], t.portalNav["/buyer/orders"], t.markets.transportCalculator],
    },
    {
      title: t.roles.admin,
      description: t.roles.adminDesc,
      features: [t.portalNav["/admin/datasets"], t.portalNav["/admin/users"], t.common.dataSources, t.common.portals],
    },
  ];

  return (
    <section id="stakeholders" className="scroll-mt-20 border-t border-slate-200 bg-slate-50 py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto mb-10 max-w-2xl sm:mb-14 text-center">
          <p className="eyebrow">{t.common.portals}</p>
          <h2 className="display-heading mt-3 text-balance text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            {t.landing.stakeholdersTitle}
          </h2>
          <p className="mt-4 text-base leading-7 text-slate-600">{t.landing.stakeholdersDescription}</p>
        </Reveal>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {GROUPS.map((item, idx) => {
            const copy = groupCopy[idx];
            return (
              <Reveal key={item.href} delay={idx * 110} className="h-full">
              <article
                className="h-full group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/5"
              >
                <span className={`h-1 w-full ${item.bar}`} aria-hidden="true" />
                <div className="flex flex-1 flex-col p-6">
                  <span className={`grid h-12 w-12 place-items-center rounded-xl ${item.chip}`}>
                    <item.icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 text-lg font-semibold text-slate-900">{copy.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{copy.description}</p>

                  <ul className="mt-5 space-y-2.5 border-t border-slate-100 pt-5">
                    {copy.features.map((feat, fIdx) => (
                      <li key={fIdx} className="flex items-start gap-2.5 text-sm text-slate-700">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>

                  <Link
                    href={item.href}
                    className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-semibold text-emerald-800 transition-colors hover:text-emerald-950"
                  >
                    <span>{t.common.openDashboard}</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </Link>
                </div>
              </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
