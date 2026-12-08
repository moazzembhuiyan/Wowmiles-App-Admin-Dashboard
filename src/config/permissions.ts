/** Admin roles and what each may do. Pure data and helpers, safe for server and client code. */
export type AdminRole = "administrator" | "operations" | "finance" | "read_only";

export const DEFAULT_ADMIN_ROLE: AdminRole = "administrator";

export const ADMIN_ROLE_LABEL: Record<AdminRole, string> = {
  administrator: "Administrator",
  operations: "Operations",
  finance: "Finance",
  read_only: "Read only",
};

export function isAdminRole(value: unknown): value is AdminRole {
  return value === "administrator" || value === "operations" || value === "finance" || value === "read_only";
}

export const AREAS = [
  "bookings",
  "loyalty",
  "agencies",
  "events",
  "academy",
  "support",
  "vendors",
  "experiences",
  "rewards",
  "campaigns",
  "notifications",
  "finance",
  "reports",
  "settings",
  "team",
  "audit",
] as const;

export type Area = (typeof AREAS)[number];
export type Permission = `${Area}.${"view" | "write"}`;
type Access = "full" | "view" | "none";

const A = (rest: Partial<Record<Area, Access>>, base: Access): Record<Area, Access> =>
  Object.fromEntries(AREAS.map((a) => [a, rest[a] ?? base])) as Record<Area, Access>;

/** Role matrix (design: Team & roles). Team and Settings are Administrator-only. */
const ACCESS: Record<AdminRole, Record<Area, Access>> = {
  administrator: A({ audit: "view" }, "full"),
  operations: A(
    {
      bookings: "full",
      loyalty: "full",
      agencies: "full",
      events: "full",
      academy: "full",
      support: "full",
      notifications: "full",
      finance: "none",
      settings: "none",
      team: "none",
    },
    "view",
  ),
  finance: A({ settings: "none", team: "none" }, "view"),
  read_only: A({ finance: "none", settings: "none", team: "none" }, "view"),
};

export function can(role: AdminRole, permission: Permission): boolean {
  const [area, action] = permission.split(".") as [Area, "view" | "write"];
  const level = ACCESS[role][area];
  if (action === "view") return level !== "none";
  return level === "full" && area !== "audit";
}

/** Route segment under /admin to its area. */
const SEGMENT_AREA: Record<string, Area> = {
  bookings: "bookings",
  loyalty: "loyalty",
  agencies: "agencies",
  events: "events",
  academy: "academy",
  support: "support",
  vendors: "vendors",
  experiences: "experiences",
  rewards: "rewards",
  campaigns: "campaigns",
  notifications: "notifications",
  finance: "finance",
  reports: "reports",
  settings: "settings",
  team: "team",
  "audit-log": "audit",
};

/** Area an /admin URL belongs to; null for the dashboard and the user's own profile. */
export function areaForPath(pathname: string): Area | null {
  const segment = pathname.split("/")[2];
  if (!segment || segment === "profile") return null;
  return SEGMENT_AREA[segment] ?? null;
}

const WRITE_PATH = /\/(new|compose|edit)(\/|$)/;

export function canViewPath(role: AdminRole, pathname: string): boolean {
  const area = areaForPath(pathname);
  if (!area) return true;
  return can(role, WRITE_PATH.test(pathname) ? `${area}.write` : `${area}.view`);
}
