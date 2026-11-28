import { NextResponse } from "next/server";
import { getSession } from "@/features/auth/session";
import { apiUrl } from "@/lib/api";

/**
 * Forwards one rejection proof to the backend as the signed-in supplier, as a private booking file
 * (`purpose=booking`, the only folder `POST /booking-claims/:id/reject` accepts evidence from).
 * Route handlers have no 1 MB body cap.
 */
export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Your session ended. Sign in again." }, { status: 401 });
  const file = (await request.formData()).get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "Choose a file." }, { status: 400 });
  const body = new FormData();
  body.set("file", file);
  const res = await fetch(`${apiUrl("/upload")}?visibility=private&purpose=booking`, {
    method: "POST",
    headers: { Authorization: `Bearer ${session.accessToken}` },
    body,
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.data?.url) {
    return NextResponse.json({ error: json?.message ?? "The upload failed. Try again." }, { status: res.status || 500 });
  }
  return NextResponse.json({ url: json.data.url as string });
}
