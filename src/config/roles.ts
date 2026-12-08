/** Portals a signed-in user can belong to. One auth flow serves all of them. */
export type Role = "admin" | "provider" | "vendor";

/** Cookies read by `src/proxy.ts` for routing only. The API checks every request itself. */
export const TOKEN_COOKIE = "wm_token";
export const ROLE_COOKIE = "wm_role";

/** Backend roles to dashboard portals. Agents have no dashboard. */
export const PORTAL_ROLE: Record<string, Role | undefined> = {
  admin: "admin",
  provider: "provider",
  supplier: "vendor",
};

export const roleHome: Record<Role, string> = {
  admin: "/admin/dashboard",
  provider: "/provider",
  vendor: "/vendor",
};

export function isRole(value: string | undefined): value is Role {
  return value === "admin" || value === "provider" || value === "vendor";
}

/** Auth screens, reachable while signed out. */
export const AUTH_ROUTES = ["/login", "/forgot-password", "/reset-password", "/apply"];

/** An invited account still on its temporary password must set its own first. */
export const SET_PASSWORD_PATH = "/set-new-password";

export function isAuthRoute(pathname: string) {
  return AUTH_ROUTES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

/** Which role owns a given path. */
export function roleForPath(pathname: string): Role | null {
  for (const role of ["admin", "provider", "vendor"] as const) {
    const prefix = `/${role}`;
    if (pathname === prefix || pathname.startsWith(`${prefix}/`)) return role;
  }
  return null;
}

/** A post-login return path is honoured only if it is a same-origin path inside the user's own portal. */
export function safeReturnPath(next: string | null | undefined, role: Role): string | null {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.includes("\\")) return null;
  if ([...next].some((c) => c.charCodeAt(0) < 32)) return null;
  const pathname = next.split(/[?#]/)[0];
  return roleForPath(pathname) === role ? next : null;
}
