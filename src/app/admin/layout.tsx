import React from "react";
import { requirePageRole } from "@/lib/server/auth";
import { PortalShell, PortalNavItem } from "@/components/shared/PortalShell";

const NAV_ITEMS: PortalNavItem[] = [
  { name: "Console", href: "/admin", iconName: "LayoutDashboard" },
  { name: "Datasets", href: "/admin/datasets", iconName: "Database" },
  { name: "Users", href: "/admin/users", iconName: "Users" },
];

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requirePageRole(["admin"], "/admin");

  return (
    <PortalShell
      portalName="Administrator"
      badgeText="Admin"
      userName={user.name}
      userMeta={user.organization || "AgriSmart Administration"}
      homeHref="/admin"
      accent="violet"
      navItems={NAV_ITEMS}
      brandIconName="Layers"
    >
      {children}
    </PortalShell>
  );
}
