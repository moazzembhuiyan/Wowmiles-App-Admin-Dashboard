/** Portals a signed-in user can belong to. One auth flow serves all of them. */
export type Role = "admin" | "provider" | "vendor";

/** Encrypted, httpOnly session cookie set by the dashboard server (see session.ts). */
export const SESSION_COOKIE = "wm_session";

/** Where each role lands after signing in, and the URL prefix that role owns. */
export const roleHome: Record<Role, string> = {
  admin: "/",
  provider: "/provider",
  vendor: "/vendor",
};

/** Where an invited account must set its own password before anything else. */
export const SET_PASSWORD_PATH = "/set-password";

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

/** A post-login return path is honoured only if it is a same-origin relative path inside the user's own portal. */
export function safeReturnPath(next: string | null | undefined, role: Role): string | null {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.includes(String.fromCharCode(92)) || [...next].some((c) => c.charCodeAt(0) < 32)) return null;
  const pathname = next.split(/[?#]/)[0];
  if (isPublicPath(pathname) || pathname === SET_PASSWORD_PATH || pathname.startsWith("/session/")) return null;
  return roleForPath(pathname) === role ? next : null;
}
