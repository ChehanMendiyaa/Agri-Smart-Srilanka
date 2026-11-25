import React from "react";
import { requirePageRole } from "@/lib/server/auth";
import { PortalShell, PortalNavItem } from "@/components/shared/PortalShell";

const NAV_ITEMS: PortalNavItem[] = [
  { name: "Marketplace", href: "/buyer", iconName: "Search" },
  { name: "Requirements", href: "/buyer/requirements", iconName: "PlusCircle" },
  { name: "Orders", href: "/buyer/orders", iconName: "ShoppingCart" },
];

export const dynamic = "force-dynamic";

export default async function BuyerLayout({ children }: { children: React.ReactNode }) {
  const user = await requirePageRole(["buyer"], "/buyer");

  return (
    <PortalShell
      portalName="Commercial Buyer"
      badgeText="Buyer"
      userName={user.name}
      userMeta={user.organization || "Commercial Buyer"}
      homeHref="/buyer"
      accent="amber"
      navItems={NAV_ITEMS}
      brandIconName="ShoppingCart"
    >
      {children}
    </PortalShell>
  );
}
