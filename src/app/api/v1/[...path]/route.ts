import type { NextRequest } from "next/server";

/**
 * Same-origin proxy to the backend: the browser calls /api/v1/*, this forwards it server-to-server.
 * It avoids CORS and mixed content (the backend is plain http), and it drops the browser's Origin
 * header, which the backend rejects (HTTP 500) for any origin not on its own allow-list.
 */
const API_URL = (process.env.API_URL ?? "").replace(/\/+$/, "").replace(/\/api\/v1$/, "");

const FORWARD = ["authorization", "content-type", "accept", "idempotency-key", "x-refresh-token"];

async function forward(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  if (!API_URL) return Response.json({ success: false, message: "API_URL is not set." }, { status: 500 });
  const { path } = await params;
  const target = `${API_URL}/api/v1/${path.map(encodeURIComponent).join("/")}${request.nextUrl.search}`;

  const headers = new Headers();
  for (const name of FORWARD) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }

  const hasBody = request.method !== "GET" && request.method !== "HEAD";
  try {
    const res = await fetch(target, {
      method: request.method,
      headers,
      body: hasBody ? await request.arrayBuffer() : undefined,
      cache: "no-store",
      redirect: "manual",
    });
    const out = new Headers();
    for (const name of ["content-type", "content-disposition", "x-trace-id"]) {
      const value = res.headers.get(name);
      if (value) out.set(name, value);
    }
    return new Response(res.body, { status: res.status, headers: out });
  } catch {
    return Response.json({ success: false, message: "Could not reach the server. Try again." }, { status: 502 });
  }
}

export { forward as GET, forward as POST, forward as PUT, forward as PATCH, forward as DELETE };
