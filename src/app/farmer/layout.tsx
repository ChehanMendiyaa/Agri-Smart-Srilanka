import React from "react";
import { requirePageRole } from "@/lib/server/auth";
import { PortalShell, PortalNavItem } from "@/components/shared/PortalShell";

const NAV_ITEMS: PortalNavItem[] = [
  { name: "Overview", href: "/farmer", iconName: "LayoutDashboard" },
  { name: "My Farm", href: "/farmer/my-farm", iconName: "MapPin" },
  { name: "Crop Recommendations", href: "/farmer/crop-recommendations", iconName: "Sprout" },
  { name: "Cultivations", href: "/farmer/cultivations", iconName: "Calendar" },
  { name: "Weather", href: "/farmer/weather", iconName: "CloudSun" },
  { name: "Disease Detection", href: "/farmer/disease-detection", iconName: "Bug" },
  { name: "Market Prices", href: "/farmer/market-prices", iconName: "TrendingUp" },
  { name: "Harvest", href: "/farmer/harvest", iconName: "Package" },
  { name: "Buyers", href: "/farmer/buyers", iconName: "Users" },
  { name: "Notifications", href: "/farmer/notifications", iconName: "Bell" },
];

export const dynamic = "force-dynamic";

export default async function FarmerLayout({ children }: { children: React.ReactNode }) {
  const user = await requirePageRole(["farmer"], "/farmer");

  return (
    <PortalShell
      portalName="Verified Grower"
      badgeText="Farmer"
      userName={user.name}
      userMeta={user.district || "Sri Lanka"}
      homeHref="/farmer"
      accent="emerald"
      navItems={NAV_ITEMS}
      brandIconName="Sprout"
      notificationsHref="/farmer/notifications"
      unreadNotifications={0}
    >
      {children}
    </PortalShell>
  );
}
