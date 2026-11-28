/** Portals a signed-in user can belong to. One auth flow serves all of them. */
export type Role = "admin" | "provider" | "vendor";

export const SESSION_COOKIE = "wm_session";
/** Prototype-only cookie carrying the admin sub-role (see permissions.ts). */
export const ADMIN_ROLE_COOKIE = "wm_admin_role";

/** Where each role lands after signing in, and the URL prefix that role owns. */
export const roleHome: Record<Role, string> = {
  admin: "/",
  provider: "/provider",
  vendor: "/vendor",
};

export function isRole(value: string | undefined): value is Role {
  return value === "admin" || value === "provider" || value === "vendor";
}

/** Role-neutral auth screens, reachable while signed out. */
export const PUBLIC_PATHS = ["/login", "/forgot-password", "/reset-password", "/apply"];

export function isPublicPath(pathname: string) {
  return PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

/** Which role owns a given path (admin owns everything outside /provider and /vendor). */
export function roleForPath(pathname: string): Role {
  if (pathname === "/provider" || pathname.startsWith("/provider/")) return "provider";
  if (pathname === "/vendor" || pathname.startsWith("/vendor/")) return "vendor";
  return "admin";
}
