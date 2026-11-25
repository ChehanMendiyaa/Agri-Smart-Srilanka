import React from "react";
import { requirePageRole } from "@/lib/server/auth";
import { PortalShell, PortalNavItem } from "@/components/shared/PortalShell";

const NAV_ITEMS: PortalNavItem[] = [
  { name: "Command Overview", href: "/government", iconName: "LayoutDashboard" },
  { name: "Demand Forecasting", href: "/government/demand-forecasting", iconName: "TrendingUp" },
  { name: "Production", href: "/government/production", iconName: "Sprout" },
  { name: "Climate", href: "/government/climate", iconName: "CloudSun" },
  { name: "Disease Surveillance", href: "/government/disease-surveillance", iconName: "Bug" },
  { name: "Food Waste", href: "/government/food-waste", iconName: "Trash2" },
  { name: "Reports", href: "/government/reports", iconName: "FileText" },
];

export const dynamic = "force-dynamic";

export default async function GovernmentLayout({ children }: { children: React.ReactNode }) {
  const user = await requirePageRole(["government"], "/government");

  return (
    <PortalShell
      portalName="DOA Officer"
      badgeText="Government"
      userName={user.name}
      userMeta={user.title || user.organization || "Department of Agriculture"}
      homeHref="/government"
      accent="blue"
      navItems={NAV_ITEMS}
      brandIconName="Shield"
    >
      {children}
    </PortalShell>
  );
}
