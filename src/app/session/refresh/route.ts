import { NextResponse, type NextRequest } from "next/server";
import { refreshTokens } from "@/features/auth/backend";
import { clearSession, getSession, saveSession } from "@/features/auth/session";

/** Rotates the tokens where cookies are writable, then returns to the page that hit a 401. */
export async function GET(request: NextRequest) {
  const next = request.nextUrl.searchParams.get("next") ?? "/";
  const target = next.startsWith("/") && !next.startsWith("//") ? next : "/";
  const session = await getSession();
  const fresh = session ? await refreshTokens(session) : null;
  if (!fresh) {
    await clearSession();
    return NextResponse.redirect(new URL("/login", request.url));
  }
  await saveSession(fresh);
  return NextResponse.redirect(new URL(target, request.url));
}
