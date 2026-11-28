"use client";

import {
  Award,
  Building2,
  BriefcaseBusiness,
  CreditCard,
  Gift,
  Globe,
  House,
  LockKeyhole,
  MessageCircle,
  Star,
  TrendingUp,
  UsersRound,
} from "lucide-react";
import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/app-shell";
import type { PortalConfig } from "@/components/layout/portal-config";

/** Vendor (partner) portal navigation, branding and signed-in user. */
const vendorConfig: PortalConfig = {
  brand: { name: "WowMiles", tagline: "Partner portal", homeHref: "/vendor", icon: Award },
  navigation: [
    { items: [{ label: "Dashboard", href: "/vendor", icon: House }] },
    {
      label: "Operations",
      items: [
        { label: "Reservations", href: "/vendor/reservations", icon: BriefcaseBusiness },
        { label: "Services", href: "/vendor/services", icon: Star },
      ],
    },
    {
      label: "Commercial",
      items: [
        { label: "Campaigns", href: "/vendor/campaigns", icon: Globe },
        { label: "Network", href: "/vendor/network", icon: UsersRound },
      ],
    },
    {
      label: "Finance",
      items: [
        { label: "Commissions", href: "/vendor/commissions", icon: TrendingUp },
        { label: "Redemptions", href: "/vendor/redemptions", icon: Gift },
        { label: "Subscription", href: "/vendor/subscription", icon: CreditCard },
      ],
    },
    {
      label: "System",
      items: [
        { label: "Team", href: "/vendor/team", icon: LockKeyhole },
        { label: "Support", href: "/vendor/support", icon: MessageCircle },
        { label: "Company profile", href: "/vendor/profile", icon: Building2 },
      ],
    },
  ],
  user: { initials: "FS", name: "Farah Saeed", role: "Emirates" },
  logoutHref: "/login",
  searchPlaceholder: "Search reservations, services…",
  notificationsSummary: "You have reservations waiting for your confirmation.",
};

export function VendorShell({ children }: { children: ReactNode }) {
  return <AppShell config={vendorConfig}>{children}</AppShell>;
}
