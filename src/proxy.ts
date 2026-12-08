import { NextResponse, type NextRequest } from "next/server";
import { isAuthRoute, isRole, roleForPath, roleHome, ROLE_COOKIE, SET_PASSWORD_PATH, TOKEN_COOKIE } from "@/config/roles";

/**
 * Route guard (Next 16: proxy.ts replaces middleware.ts). It only decides where to send the user;
 * the API checks the token on every request, and the admin layout checks the admin role.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const token = request.cookies.get(TOKEN_COOKIE)?.value;
  const roleValue = request.cookies.get(ROLE_COOKIE)?.value;
  const role = token && isRole(roleValue) ? roleValue : null;

  const redirect = (to: string) => NextResponse.redirect(new URL(to, request.url));

  if (!role) {
    if (isAuthRoute(pathname)) return NextResponse.next();
    const res = redirect(pathname === "/" ? "/login" : `/login?next=${encodeURIComponent(pathname + search)}`);
    res.cookies.delete(TOKEN_COOKIE);
    res.cookies.delete(ROLE_COOKIE);
    return res;
  }

  if (pathname === "/" || pathname === "/login") return redirect(roleHome[role]);
  if (pathname === SET_PASSWORD_PATH || pathname.startsWith("/reset-password") || pathname === "/forgot-password")
    return NextResponse.next();

  const owner = roleForPath(pathname);
  if (owner && owner !== role) return redirect(roleHome[role]);

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|images/|.*\\.(?:png|jpg|jpeg|svg|webp|ico|woff2?)$).*)"],
};
