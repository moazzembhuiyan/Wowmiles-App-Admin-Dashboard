import { DEFAULT_ADMIN_ROLE, canViewPath, isAdminRole } from "@/features/auth/permissions";
import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_ROLE_COOKIE, SESSION_COOKIE, isPublicPath, isRole, roleForPath, roleHome } from "@/features/auth/roles";

/** Route guard: signed-out users go to /login; signed-in users stay inside their own portal. */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const cookie = request.cookies.get(SESSION_COOKIE)?.value;
  const role = isRole(cookie) ? cookie : null;

  if (!role) {
    if (isPublicPath(pathname)) return NextResponse.next();
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (pathname === "/login") {
    return NextResponse.redirect(new URL(roleHome[role], request.url));
  }
  if (!isPublicPath(pathname) && roleForPath(pathname) !== role) {
    return NextResponse.redirect(new URL(roleHome[role], request.url));
  }
  if (role === "admin") {
    const stored = request.cookies.get(ADMIN_ROLE_COOKIE)?.value;
    const adminRole = isAdminRole(stored) ? stored : DEFAULT_ADMIN_ROLE;
    if (!canViewPath(adminRole, pathname)) return NextResponse.redirect(new URL("/", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|images/|.*\.(?:svg|png|jpg|jpeg|webp|ico)$).*)"],
};
