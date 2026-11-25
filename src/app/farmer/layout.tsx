"use client";

import React from "react";
import {
  LayoutDashboard,
  MapPin,
  Sprout,
  Calendar,
  CloudSun,
  Bug,
  TrendingUp,
  Package,
  Users,
  Bell,
} from "lucide-react";
import { DEMO_USERS } from "@/lib/data/demoFarms";
import { PortalShell, PortalNavItem } from "@/components/shared/PortalShell";

const NAV_ITEMS: PortalNavItem[] = [
  { name: "Overview", href: "/farmer", icon: LayoutDashboard },
  { name: "My Farm", href: "/farmer/my-farm", icon: MapPin },
  { name: "Crop Recommendations", href: "/farmer/crop-recommendations", icon: Sprout },
  { name: "Cultivations", href: "/farmer/cultivations", icon: Calendar },
  { name: "Weather", href: "/farmer/weather", icon: CloudSun },
  { name: "Disease Detection", href: "/farmer/disease-detection", icon: Bug },
  { name: "Market Prices", href: "/farmer/market-prices", icon: TrendingUp },
  { name: "Harvest", href: "/farmer/harvest", icon: Package },
  { name: "Buyers", href: "/farmer/buyers", icon: Users },
  { name: "Notifications", href: "/farmer/notifications", icon: Bell },
];

export default function FarmerLayout({ children }: { children: React.ReactNode }) {
  return (
    <PortalShell
      portalName="Verified Grower"
      badgeText="Farmer"
      userName={DEMO_USERS.farmer.name}
      userMeta={`${DEMO_USERS.farmer.district} · WU1`}
      homeHref="/farmer"
      accent="emerald"
      navItems={NAV_ITEMS}
      brandIcon={Sprout}
      notificationsHref="/farmer/notifications"
      unreadNotifications={2}
    >
      {children}
    </PortalShell>
  );
}
