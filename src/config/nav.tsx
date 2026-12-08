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
  type LucideIcon,
} from "lucide-react";
import type { Area } from "./permissions";

export type NavItem = { label: string; href: string; icon: LucideIcon; area?: Area };
export type NavGroup = { label?: string; items: NavItem[] };

export type PortalNav = {
  brand: { name: string; tagline: string; homeHref: string };
  groups: NavGroup[];
};

export const adminNav: PortalNav = {
  brand: { name: "WowMiles", tagline: "Admin console", homeHref: "/admin/dashboard" },
  groups: [
    { items: [{ label: "Dashboard", href: "/admin/dashboard", icon: House }] },
    {
      label: "Operations",
      items: [
        { label: "Bookings", href: "/admin/bookings", icon: BriefcaseBusiness, area: "bookings" },
        { label: "Agencies", href: "/admin/agencies", icon: UsersRound, area: "agencies" },
        { label: "Loyalty", href: "/admin/loyalty", icon: Award, area: "loyalty" },
        { label: "Events", href: "/admin/events", icon: CalendarDays, area: "events" },
        { label: "Academy", href: "/admin/academy", icon: BookOpen, area: "academy" },
        { label: "Support", href: "/admin/support", icon: MessageCircle, area: "support" },
      ],
    },
    {
      label: "Commercial",
      items: [
        { label: "Vendors", href: "/admin/vendors", icon: Building2, area: "vendors" },
        { label: "Experiences", href: "/admin/experiences", icon: Star, area: "experiences" },
        { label: "Rewards", href: "/admin/rewards", icon: Gift, area: "rewards" },
        { label: "Campaigns", href: "/admin/campaigns", icon: Globe, area: "campaigns" },
        { label: "Notifications", href: "/admin/notifications", icon: Bell, area: "notifications" },
      ],
    },
    {
      label: "Finance",
      items: [
        { label: "Finance", href: "/admin/finance", icon: CreditCard, area: "finance" },
        { label: "Reports", href: "/admin/reports", icon: TrendingUp, area: "reports" },
      ],
    },
    {
      label: "System",
      items: [
        { label: "Settings", href: "/admin/settings", icon: Settings, area: "settings" },
        { label: "Team & roles", href: "/admin/team", icon: LockKeyhole, area: "team" },
        { label: "Audit log", href: "/admin/audit-log", icon: Info, area: "audit" },
      ],
    },
  ],
};

/** Page title for the header: the nav item with the longest matching href. */
export function titleForPath(nav: PortalNav, pathname: string): string {
  let best: NavItem | null = null;
  for (const group of nav.groups)
    for (const item of group.items)
      if ((pathname === item.href || pathname.startsWith(`${item.href}/`)) && item.href.length > (best?.href.length ?? 0))
        best = item;
  if (best) return best.label;
  if (pathname.endsWith("/profile")) return "My profile";
  return "Dashboard";
}
