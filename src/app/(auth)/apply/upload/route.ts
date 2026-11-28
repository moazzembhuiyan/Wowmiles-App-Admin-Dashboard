import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { APPLY_COOKIE } from "@/features/vendor/apply/backend";
import { apiUrl } from "@/lib/api";

/** Forwards one private document to the backend with the signup token. Route handlers have no 1 MB body cap. */
export async function POST(request: Request) {
  const token = (await cookies()).get(APPLY_COOKIE)?.value;
  if (!token) return NextResponse.json({ error: "Go back to step 1 and continue again." }, { status: 401 });
  const file = (await request.formData()).get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "Choose a file." }, { status: 400 });
  const body = new FormData();
  body.set("file", file);
  const res = await fetch(`${apiUrl("/upload")}?visibility=private&purpose=kyc`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body,
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.data?.url) {
    return NextResponse.json({ error: json?.message ?? "The upload failed. Try again." }, { status: res.status || 500 });
  }
  return NextResponse.json({ url: json.data.url as string });
}
