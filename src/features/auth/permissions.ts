/** Admin roles and what each may do. Pure data and helpers, safe for server and client code. */
export type AdminRole = "administrator" | "operations" | "finance" | "read_only";

export const ADMIN_ROLES: AdminRole[] = ["administrator", "operations", "finance", "read_only"];
export const DEFAULT_ADMIN_ROLE: AdminRole = "administrator";

export const ADMIN_ROLE_LABEL: Record<AdminRole, string> = {
  administrator: "Administrator",
  operations: "Operations",
  finance: "Finance",
  read_only: "Read only",
};

export function isAdminRole(value: string | undefined): value is AdminRole {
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

/**
 * Role matrix, mirroring the design's Team & roles screens (admin P86-P87).
 * Team and programme Settings are Administrator-only; Finance is hidden from Operations and Read only.
 */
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
  // The design restricts writes to rates, reward pricing and invoices to Administrators;
  // Finance sees every area, including Finance, without changing it.
  finance: A({ settings: "none", team: "none" }, "view"),
  read_only: A({ finance: "none", settings: "none", team: "none" }, "view"),
};

export function can(role: AdminRole, permission: Permission): boolean {
  const [area, action] = permission.split(".") as [Area, "view" | "write"];
  const level = ACCESS[role][area];
  if (action === "view") return level !== "none";
  return level === "full" && area !== "audit";
}

const PATH_AREAS: [prefix: string, area: Area][] = [
  ["/bookings", "bookings"],
  ["/loyalty", "loyalty"],
  ["/agencies", "agencies"],
  ["/events", "events"],
  ["/academy", "academy"],
  ["/support", "support"],
  ["/vendors", "vendors"],
  ["/experiences", "experiences"],
  ["/rewards", "rewards"],
  ["/campaigns", "campaigns"],
  ["/notifications", "notifications"],
  ["/finance", "finance"],
  ["/reports", "reports"],
  ["/settings", "settings"],
  ["/team", "team"],
  ["/audit-log", "audit"],
];

/** Area an admin URL belongs to; null for the dashboard and a user's own profile, open to every role. */
export function areaForPath(pathname: string): Area | null {
  if (pathname === "/settings/profile") return null;
  const hit = PATH_AREAS.find(([p]) => pathname === p || pathname.startsWith(`${p}/`));
  return hit ? hit[1] : null;
}

/** Create, compose and edit screens are write-only: a role that cannot write is sent away even by URL. */
const WRITE_PATH = /\/(new|compose|edit)(\/|$)/;

export function canViewPath(role: AdminRole, pathname: string): boolean {
  const area = areaForPath(pathname);
  if (!area) return true;
  return can(role, WRITE_PATH.test(pathname) ? `${area}.write` : `${area}.view`);
}
