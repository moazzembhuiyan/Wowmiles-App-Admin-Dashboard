"use client";

import { Award, BriefcaseBusiness, Building2, Star, TrendingUp, FileText } from "lucide-react";
import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/app-shell";
import type { PortalConfig } from "@/components/layout/portal-config";

/** Provider portal navigation, branding and signed-in user. */
const providerConfig: PortalConfig = {
  brand: { name: "WowMiles", tagline: "Provider portal", homeHref: "/provider", icon: Award },
  navigation: [
    { items: [{ label: "Requests", href: "/provider/requests", icon: BriefcaseBusiness }] },
    { label: "Operations", items: [{ label: "Listings", href: "/provider/listings", icon: Star }] },
    {
      label: "Finance",
      items: [
        { label: "Settlements", href: "/provider/settlements", icon: TrendingUp },
        { label: "Agreement", href: "/provider/settlements/agreement", icon: FileText },
      ],
    },
    { label: "System", items: [{ label: "Company profile", href: "/provider/profile", icon: Building2 }] },
  ],
  user: { initials: "LH", name: "Layla Haddad", role: "Anantara Experiences" },
  logoutHref: "/login",
  searchPlaceholder: "Search requests, guests…",
  notificationsSummary: "3 booking requests are waiting for your confirmation.",
};

export function ProviderShell({ children }: { children: ReactNode }) {
  return <AppShell config={providerConfig}>{children}</AppShell>;
}
