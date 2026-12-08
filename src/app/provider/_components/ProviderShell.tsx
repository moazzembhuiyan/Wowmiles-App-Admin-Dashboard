"use client";

import { Award, BriefcaseBusiness, Building2, FileText, Star, TrendingUp } from "lucide-react";
import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/app-shell";
import type { PortalConfig } from "@/components/layout/portal-config";
import { useGetProviderProfileQuery } from "@/redux/api/provider/profileApi";
import { selectUser } from "@/redux/features/authSlice";
import { useAppSelector } from "@/redux/hooks";
import { initials } from "@/utils/format";

/** Provider portal navigation and branding; the signed-in user comes from Redux. */
const providerConfig: Omit<PortalConfig, "user"> = {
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
  logoutHref: "/login",
  searchPlaceholder: "Search requests, guests…",
  notificationsSummary: "3 booking requests are waiting for your confirmation.",
};

export function ProviderShell({ children }: { children: ReactNode }) {
  const user = useAppSelector(selectUser);
  // The company name under the user comes from the provider profile (cached and shared with the profile page).
  const { data: profile } = useGetProviderProfileQuery();
  const company = profile?.data.tradingName || profile?.data.legalName || "Provider";
  const name = user?.name ?? "";

  return <AppShell config={{ ...providerConfig, user: { initials: initials(name), name, role: company } }}>{children}</AppShell>;
}
