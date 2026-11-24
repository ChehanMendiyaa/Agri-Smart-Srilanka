"use client";

import React from "react";
import { Layers, LayoutDashboard, Database, Users } from "lucide-react";
import { DEMO_USERS } from "@/lib/data/demoFarms";
import { PortalShell, PortalNavItem } from "@/components/shared/PortalShell";

const NAV_ITEMS: PortalNavItem[] = [
  { name: "Console", href: "/admin", icon: LayoutDashboard },
  { name: "Datasets", href: "/admin/datasets", icon: Database },
  { name: "Users", href: "/admin/users", icon: Users },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <PortalShell
      portalName="Administrator"
      badgeText="Admin"
      userName={DEMO_USERS.admin.name}
      userMeta={DEMO_USERS.admin.organization || "AgriSmart Administration"}
      homeHref="/admin"
      accent="violet"
      navItems={NAV_ITEMS}
      brandIcon={Layers}
    >
      {children}
    </PortalShell>
  );
}
