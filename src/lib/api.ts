import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { refreshTokens } from "@/features/auth/backend";
import { getSession, saveSession } from "@/features/auth/session";
import type { Session } from "@/features/auth/session-token";

/** Error returned by the backend: HTTP status, machine code (e.g. ADMIN_READ_ONLY) and a readable message. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly traceId?: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
  get isPermission() {
    return this.code === "ADMIN_READ_ONLY" || this.code === "ADMIN_PERMISSION_DENIED";
  }
}

type Envelope<T> = {
  success: boolean;
  message?: string;
  data: T;
  meta?: Record<string, unknown>;
  error?: { path?: string; message: string }[];
  traceId?: string;
};
export type ApiResult<T> = { data: T; meta: Record<string, unknown> | undefined };

export function apiUrl(path: string): string {
  const base = process.env.API_URL;
  if (!base) throw new Error("API_URL is not set.");
  return `${base.replace(/\/+$/, "")}/api/v1${path.startsWith("/") ? path : `/${path}`}`;
}

/** The backend puts the machine code at the start of the message: "ADMIN_READ_ONLY: your role...". */
export function parseError(status: number, body: Partial<Envelope<unknown>> | null): ApiError {
  const raw = body?.message ?? "Request failed";
  const match = /^([A-Z][A-Z0-9_]{2,}):\s*(.*)$/.exec(raw);
  const detail = body?.error
    ?.map((e) => e.message)
    .filter((m) => m && m !== raw)
    .join(" ");
  const message = match ? match[2] : raw;
  return new ApiError(status, match ? match[1] : `HTTP_${status}`, detail ? `${message} ${detail}` : message, body?.traceId);
}

/** A fresh UUID for `Idempotency-Key` on miles and money writes. Create it once per user intent and reuse it on retry. */
export const newIdempotencyKey = () => crypto.randomUUID();

type Options = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  query?: Record<string, string | number | undefined>;
  idempotencyKey?: string;
};

async function send(path: string, token: string, o: Options) {
  const url = new URL(apiUrl(path));
  for (const [k, v] of Object.entries(o.query ?? {})) if (v !== undefined && v !== "") url.searchParams.set(k, String(v));
  return fetch(url, {
    method: o.method ?? "GET",
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${token}`,
      ...(o.body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(o.idempotencyKey ? { "Idempotency-Key": o.idempotencyKey } : {}),
    },
    body: o.body !== undefined ? JSON.stringify(o.body) : undefined,
  });
}

/**
 * Refresh once. Cookies are writable in server actions and route handlers only; while rendering a page,
 * the rotated token cannot be stored, so the user goes through /session/refresh, which can, and returns.
 */
async function recover(session: Session): Promise<Session> {
  const next = await refreshTokens(session);
  if (!next) redirect("/session/expired");
  try {
    await saveSession(next);
  } catch {
    const back = (await headers()).get("x-wm-url") ?? "/";
    redirect(`/session/refresh?next=${encodeURIComponent(back)}`);
  }
  return next;
}

/**
 * Server-side call to the backend as the signed-in user. Sends the bearer from the session,
 * retries once after a refresh on 401, sends the user to /login when the session is gone,
 * and throws `ApiError` for every other failure.
 */
export async function api<T>(path: string, options: Options = {}): Promise<ApiResult<T>> {
  let session = await getSession();
  if (!session) redirect("/session/expired");

  let res = await send(path, session.accessToken, options);
  if (res.status === 401) {
    session = await recover(session);
    res = await send(path, session.accessToken, options);
    if (res.status === 401) redirect("/session/expired");
  }

  const body = (await res.json().catch(() => null)) as Envelope<T> | null;
  if (!res.ok || !body?.success) throw parseError(res.status, body);
  return { data: body.data, meta: body.meta };
}
