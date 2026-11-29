"use client";

import {
  Award,
  Bell,
  BookOpen,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  CreditCard,
  Gift,
  Globe,
  House,
  Info,
  LockKeyhole,
  MessageCircle,
  Settings,
  Star,
  TrendingUp,
  UsersRound,
} from "lucide-react";
import type { ReactNode } from "react";
import { useAdminRole } from "@/features/auth/can";
import { ADMIN_ROLE_LABEL, areaForPath, can } from "@/features/auth/permissions";
import { AppShell } from "@/components/layout/app-shell";
import type { PortalConfig } from "@/components/layout/portal-config";

/** Admin portal navigation, branding and signed-in user. */
const adminConfig: PortalConfig = {
  brand: { name: "WowMiles", tagline: "Admin console", homeHref: "/", icon: Award },
  navigation: [
    { items: [{ label: "Dashboard", href: "/", icon: House }] },
    {
      label: "Operations",
      items: [
        { label: "Bookings", href: "/bookings", icon: BriefcaseBusiness },
        { label: "Agencies", href: "/agencies", icon: UsersRound },
        { label: "Loyalty", href: "/loyalty", icon: Award },
        { label: "Events", href: "/events", icon: CalendarDays },
        { label: "Academy", href: "/academy", icon: BookOpen },
        { label: "Support", href: "/support", icon: MessageCircle },
      ],
    },
    {
      label: "Commercial",
      items: [
        { label: "Vendors", href: "/vendors", icon: Building2 },
        { label: "Experiences", href: "/experiences", icon: Star },
        { label: "Rewards", href: "/rewards", icon: Gift },
        { label: "Campaigns", href: "/campaigns", icon: Globe },
        { label: "Notifications", href: "/notifications", icon: Bell },
      ],
    },
    {
      label: "Finance",
      items: [
        { label: "Finance", href: "/finance", icon: CreditCard },
        { label: "Reports", href: "/reports", icon: TrendingUp },
      ],
    },
    {
      label: "System",
      items: [
        { label: "Settings", href: "/settings", icon: Settings },
        { label: "Team & roles", href: "/team", icon: LockKeyhole },
        { label: "Audit log", href: "/audit-log", icon: Info },
      ],
    },
  ],
  user: { initials: "AM", name: "Amira Nasser", role: "Administrator" },
  logoutHref: "/login",
  searchPlaceholder: "Search bookings, agencies…",
  notificationsSummary: "Nothing is waiting for you right now.",
};

/** Sidebar and user card follow the signed-in admin role; areas the role cannot open are hidden. */
export function AdminShell({
  children,
  person,
  summary,
}: {
  children: ReactNode;
  person?: { name: string; initials: string };
  summary?: string;
}) {
  const role = useAdminRole();
  const config: PortalConfig = {
    ...adminConfig,
    notificationsSummary: summary ?? adminConfig.notificationsSummary,
    navigation: adminConfig.navigation
      .map((group) => ({
        ...group,
        items: group.items.filter((item) => {
          const area = areaForPath(item.href);
          return !area || can(role, `${area}.view`);
        }),
      }))
      .filter((group) => group.items.length > 0),
    user: person
      ? { initials: person.initials, name: person.name, role: ADMIN_ROLE_LABEL[role] }
      : { ...adminConfig.user, role: ADMIN_ROLE_LABEL[role] },
  };
  return <AppShell config={config}>{children}</AppShell>;
}
