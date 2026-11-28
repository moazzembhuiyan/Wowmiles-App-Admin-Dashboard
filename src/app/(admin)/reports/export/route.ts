import { NextResponse, type NextRequest } from "next/server";
import { refreshTokens } from "@/features/auth/backend";
import { getSession, saveSession } from "@/features/auth/session";
import { apiUrl } from "@/lib/api";

const REPORTS = new Set(["agencies", "vendors", "loyalty", "engagement"]);

/** Streams `GET /admin/analytics/:report?format=csv` from the backend as a download. */
export async function GET(request: NextRequest) {
  const report = request.nextUrl.searchParams.get("report") ?? "";
  if (!REPORTS.has(report)) return NextResponse.json({ message: "Unknown report" }, { status: 400 });

  let session = await getSession();
  if (!session) return NextResponse.redirect(new URL("/session/expired", request.url));

  const url = new URL(apiUrl(`/admin/analytics/${report}`));
  url.searchParams.set("format", "csv");
  for (const key of ["from", "to"]) {
    const value = request.nextUrl.searchParams.get(key);
    if (value) url.searchParams.set(key, value);
  }

  const call = (token: string) => fetch(url, { cache: "no-store", headers: { Authorization: `Bearer ${token}` } });
  let res = await call(session.accessToken);
  if (res.status === 401) {
    const next = await refreshTokens(session);
    if (!next) return NextResponse.redirect(new URL("/session/expired", request.url));
    await saveSession(next);
    session = next;
    res = await call(session.accessToken);
  }

  if (!res.ok || !res.body) {
    const body = (await res.json().catch(() => null)) as { message?: string } | null;
    const raw = body?.message ?? "Export failed";
    const message = /^[A-Z][A-Z0-9_]{2,}:\s*(.*)$/.exec(raw)?.[1] ?? raw;
    return NextResponse.json({ message }, { status: res.status || 502 });
  }

  const headers = new Headers({ "Content-Type": res.headers.get("content-type") ?? "text/csv; charset=utf-8", "Cache-Control": "no-store" });
  headers.set("Content-Disposition", res.headers.get("content-disposition") ?? `attachment; filename="wowmiles-${report}.csv"`);
  return new NextResponse(res.body, { status: 200, headers });
}
