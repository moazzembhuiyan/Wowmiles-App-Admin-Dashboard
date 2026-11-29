import { NextResponse, type NextRequest } from "next/server";
import { clearSession } from "@/features/auth/session";

/** Ends a session the backend no longer accepts and sends the user to sign in. */
export async function GET(request: NextRequest) {
  await clearSession();
  return NextResponse.redirect(new URL("/login?expired=1", request.url));
}
