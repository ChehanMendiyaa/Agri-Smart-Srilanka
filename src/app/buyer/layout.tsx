"use client";

import React from "react";
import { ShoppingCart, Search, PlusCircle } from "lucide-react";
import { DEMO_USERS } from "@/lib/data/demoFarms";
import { PortalShell, PortalNavItem } from "@/components/shared/PortalShell";

const NAV_ITEMS: PortalNavItem[] = [
  { name: "Marketplace", href: "/buyer", icon: Search },
  { name: "Requirements", href: "/buyer/requirements", icon: PlusCircle },
  { name: "Orders", href: "/buyer/orders", icon: ShoppingCart },
];

export default function BuyerLayout({ children }: { children: React.ReactNode }) {
  return (
    <PortalShell
      portalName="Commercial Buyer"
      badgeText="Buyer"
      userName={DEMO_USERS.buyer.name}
      userMeta={DEMO_USERS.buyer.organization || "Commercial Buyer"}
      homeHref="/buyer"
      accent="amber"
      navItems={NAV_ITEMS}
      brandIcon={ShoppingCart}
    >
      {children}
    </PortalShell>
  );
}
