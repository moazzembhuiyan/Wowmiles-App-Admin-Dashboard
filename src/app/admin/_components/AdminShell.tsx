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
import { AppShell } from "@/components/layout/app-shell";
import type { PortalConfig } from "@/components/layout/portal-config";
import { ADMIN_ROLE_LABEL, areaForPath, can } from "@/config/permissions";
import { useAdminRole } from "@/hooks/can";
import { useGetAdminCountsQuery } from "@/redux/api/dashboardApi";
import { selectUser } from "@/redux/features/authSlice";
import { useAppSelector } from "@/redux/hooks";
import { initials } from "@/utils/format";

/** Admin portal navigation and branding (design: Admin Dashboard). */
const adminConfig: PortalConfig = {
  brand: { name: "WowMiles", tagline: "Admin console", homeHref: "/admin/dashboard", icon: Award },
  navigation: [
    { items: [{ label: "Dashboard", href: "/admin/dashboard", icon: House }] },
    {
      label: "Operations",
      items: [
        { label: "Bookings", href: "/admin/bookings", icon: BriefcaseBusiness },
        { label: "Agencies", href: "/admin/agencies", icon: UsersRound },
        { label: "Loyalty", href: "/admin/loyalty", icon: Award },
        { label: "Events", href: "/admin/events", icon: CalendarDays },
        { label: "Academy", href: "/admin/academy", icon: BookOpen },
        { label: "Support", href: "/admin/support", icon: MessageCircle },
      ],
    },
    {
      label: "Commercial",
      items: [
        { label: "Vendors", href: "/admin/vendors", icon: Building2 },
        { label: "Experiences", href: "/admin/experiences", icon: Star },
        { label: "Rewards", href: "/admin/rewards", icon: Gift },
        { label: "Campaigns", href: "/admin/campaigns", icon: Globe },
        { label: "Notifications", href: "/admin/notifications", icon: Bell },
      ],
    },
    {
      label: "Finance",
      items: [
        { label: "Finance", href: "/admin/finance", icon: CreditCard },
        { label: "Reports", href: "/admin/reports", icon: TrendingUp },
      ],
    },
    {
      label: "System",
      items: [
        { label: "Settings", href: "/admin/settings", icon: Settings },
        { label: "Team & roles", href: "/admin/team", icon: LockKeyhole },
        { label: "Audit log", href: "/admin/audit-log", icon: Info },
      ],
    },
  ],
  user: { initials: "", name: "", role: "" },
  logoutHref: "/login",
  searchPlaceholder: "Search bookings, agencies…",
  notificationsSummary: "Nothing is waiting for you right now.",
};

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** Bell text from the live sidebar counts; undefined while they cannot be read. */
function useNotificationsSummary(): string | undefined {
  const { data } = useGetAdminCountsQuery(undefined, { pollingInterval: 60_000 });
  const c = data?.data;
  if (!c) return undefined;
  const parts: string[] = [];
  if (c.agencies?.pending) parts.push(`${plural(c.agencies.pending, "agency is", "agencies are")} waiting for verification`);
  if (c.suppliers?.pendingApplications)
    parts.push(
      `${plural(c.suppliers.pendingApplications, "supplier application is", "supplier applications are")} waiting for review`,
    );
  const bookings = (c.reservations?.overdue ?? 0) + (c.reservations?.awaiting ?? 0);
  if (bookings) parts.push(`${plural(bookings, "booking needs", "bookings need")} a supplier response`);
  return parts.length ? `${parts.join(", ")}.` : "Nothing is waiting for you right now.";
}

/** Sidebar and user card follow the signed-in admin role; areas the role cannot open are hidden. */
export function AdminShell({ children }: { children: ReactNode }) {
  const role = useAdminRole();
  const user = useAppSelector(selectUser);
  const summary = useNotificationsSummary();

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
    user: { initials: initials(user?.name), name: user?.name ?? "", role: ADMIN_ROLE_LABEL[role] },
  };
  return <AppShell config={config}>{children}</AppShell>;
}
