import { canViewPath, DEFAULT_ADMIN_ROLE } from "@/features/auth/permissions";
import { NextResponse, type NextRequest } from "next/server";
import { refreshTokens } from "@/features/auth/backend";
import { SESSION_COOKIE, SET_PASSWORD_PATH, isPublicPath, roleForPath, roleHome } from "@/features/auth/roles";
import { cookieOptions, openSession, sealSession } from "@/features/auth/session-token";

/** Refresh when the access token has less than this many seconds left. */
const REFRESH_WINDOW_S = 30;

/**
 * Route guard. The role and admin role come from the encrypted session cookie, never from anything
 * the browser can set. Signed-out users go to /login; signed-in users stay inside their own portal.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  // Session maintenance routes decide for themselves.
  if (pathname.startsWith("/session/")) return NextResponse.next();

  let session = await openSession(request.cookies.get(SESSION_COOKIE)?.value);
  let rotated: string | null = null;

  if (session && session.accessExp - Date.now() / 1000 < REFRESH_WINDOW_S) {
    const fresh = await refreshTokens(session);
    if (fresh) {
      session = fresh;
      rotated = await sealSession(fresh);
      request.cookies.set(SESSION_COOKIE, rotated);
    } else {
      session = null;
    }
  }

  const redirect = (to: string) => {
    const res = NextResponse.redirect(new URL(to, request.url));
    if (!session && request.cookies.has(SESSION_COOKIE)) res.cookies.delete(SESSION_COOKIE);
    return res;
  };

  if (!session) {
    if (isPublicPath(pathname)) {
      const res = NextResponse.next();
      if (request.cookies.has(SESSION_COOKIE)) res.cookies.delete(SESSION_COOKIE);
      return res;
    }
    const target = pathname === "/" ? "/login" : `/login?next=${encodeURIComponent(pathname + request.nextUrl.search)}`;
    return redirect(target);
  }

  const { role } = session;
  // An invited account on its temporary password can reach nothing but the set-password screen.
  if (session.mustChangePassword) {
    if (pathname !== SET_PASSWORD_PATH) return redirect(SET_PASSWORD_PATH);
    const res = NextResponse.next();
    if (rotated) res.cookies.set(SESSION_COOKIE, rotated, cookieOptions(session.refreshExp));
    return res;
  }
  if (pathname === SET_PASSWORD_PATH) return redirect(roleHome[role]);
  if (pathname === "/login") return redirect(roleHome[role]);
  if (!isPublicPath(pathname) && roleForPath(pathname) !== role) return redirect(roleHome[role]);
  if (role === "admin" && !canViewPath(session.adminRole ?? DEFAULT_ADMIN_ROLE, pathname)) return redirect("/");

  const headers = new Headers(request.headers);
  headers.set("x-wm-url", pathname + request.nextUrl.search);
  const res = NextResponse.next({ request: { headers } });
  if (rotated) res.cookies.set(SESSION_COOKIE, rotated, cookieOptions(session.refreshExp));
  return res;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|images/|.*\.(?:svg|png|jpg|jpeg|webp|ico)$).*)"],
};
