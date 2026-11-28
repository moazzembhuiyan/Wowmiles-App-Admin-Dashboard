import { NextResponse } from "next/server";
import { getSession } from "@/features/auth/session";
import { apiUrl } from "@/lib/api";

/**
 * Forwards one file to the backend as the signed-in supplier. Route handlers have no 1 MB body cap.
 * `?kind=logo` stores a public image, `?kind=document` a private partner document.
 */
export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Your session ended. Sign in again." }, { status: 401 });
  const kind = new URL(request.url).searchParams.get("kind");
  const file = (await request.formData()).get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "Choose a file." }, { status: 400 });
  const body = new FormData();
  body.set("file", file);
  const query = kind === "logo" ? "" : "?visibility=private&purpose=partner";
  const res = await fetch(`${apiUrl("/upload")}${query}`, {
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
