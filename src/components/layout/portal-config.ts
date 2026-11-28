import type { LucideIcon } from "lucide-react";

export type NavItem = { label: string; href: string; icon: LucideIcon };

export type NavGroup = {
  /** Omit for the ungrouped top item(s), e.g. "Dashboard". */
  label?: string;
  items: NavItem[];
};

/**
 * Everything that differs between portals (admin / provider / vendor).
 * The shell components are generic and only read from this config.
 */
export type PortalConfig = {
  brand: { name: string; tagline: string; homeHref: string; icon: LucideIcon };
  navigation: NavGroup[];
  user: { initials: string; name: string; role: string };
  logoutHref: string;
  searchPlaceholder: string;
  notificationsSummary: string;
};
