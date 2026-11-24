"use client";

import React from "react";
import {
  Shield,
  LayoutDashboard,
  TrendingUp,
  CloudSun,
  Bug,
  Trash2,
  FileText,
  Sprout,
} from "lucide-react";
import { DEMO_USERS } from "@/lib/data/demoFarms";
import { PortalShell, PortalNavItem } from "@/components/shared/PortalShell";

const NAV_ITEMS: PortalNavItem[] = [
  { name: "Command Overview", href: "/government", icon: LayoutDashboard },
  { name: "Demand Forecasting", href: "/government/demand-forecasting", icon: TrendingUp },
  { name: "Production", href: "/government/production", icon: Sprout },
  { name: "Climate", href: "/government/climate", icon: CloudSun },
  { name: "Disease Surveillance", href: "/government/disease-surveillance", icon: Bug },
  { name: "Food Waste", href: "/government/food-waste", icon: Trash2 },
  { name: "Reports", href: "/government/reports", icon: FileText },
];

export default function GovernmentLayout({ children }: { children: React.ReactNode }) {
  return (
    <PortalShell
      portalName="DOA Officer"
      badgeText="Government"
      userName={DEMO_USERS.government.name}
      userMeta={DEMO_USERS.government.title || "DOA Officer"}
      homeHref="/government"
      accent="blue"
      navItems={NAV_ITEMS}
      brandIcon={Shield}
    >
      {children}
    </PortalShell>
  );
}
