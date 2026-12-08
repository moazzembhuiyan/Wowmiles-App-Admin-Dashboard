import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from "@reduxjs/toolkit/query/react";
import { logout, setTokens } from "../features/authSlice";

/** Every backend answer is wrapped in this envelope. */
export type ApiResponse<T> = {
  success: boolean;
  message?: string;
  data: T;
  meta?: PageMeta & Record<string, unknown>;
};

export type PageMeta = { page?: number; limit?: number; total?: number; totalPage?: number; totalPages?: number };

type AuthState = { auth: { token: string | null; refreshToken: string | null } };

/** Same origin: next.config.ts forwards /api/v1/* to the backend. */
export const API_BASE = "/api/v1";

const baseQuery = fetchBaseQuery({
  baseUrl: API_BASE,
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as AuthState).auth.token;
    if (token && !headers.has("Authorization")) headers.set("Authorization", `Bearer ${token}`);
    return headers;
  },
});

/** Calls that must never trigger a refresh. */
const NO_REFRESH = ["/auth/login-with-email", "/auth/refresh-token", "/auth/forgot-password", "/auth/reset-password"];
const urlOf = (args: string | FetchArgs) => (typeof args === "string" ? args : args.url);

type RefreshData = { accessToken: string; refreshToken: string; refreshTokenExpiresAt?: string };

// Only one refresh at a time; concurrent 401s wait for the same one.
let refreshing: Promise<RefreshData | null> | null = null;

function refresh(refreshToken: string | null): Promise<RefreshData | null> {
  if (!refreshToken) return Promise.resolve(null);
  refreshing ??= fetch(`${API_BASE}/auth/refresh-token`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken }),
  })
    .then((res) => (res.ok ? res.json() : null))
    .then((json) => (json?.success && json.data?.accessToken ? (json.data as RefreshData) : null))
    .catch(() => null)
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

const baseQueryWithRefreshToken: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions,
) => {
  let result = await baseQuery(args, api, extraOptions);
  if (result.error?.status !== 401 || NO_REFRESH.some((p) => urlOf(args).startsWith(p))) return result;

  const next = await refresh((api.getState() as AuthState).auth.refreshToken);
  if (next) {
    api.dispatch(
      setTokens({
        token: next.accessToken,
        refreshToken: next.refreshToken,
        refreshTokenExpiresAt: next.refreshTokenExpiresAt ?? null,
      }),
    );
    result = await baseQuery(args, api, extraOptions);
  } else {
    api.dispatch(logout());
    if (typeof window !== "undefined") window.location.replace("/login?expired=1");
  }
  return result;
};

export const baseApi = createApi({
  reducerPath: "baseApi",
  tagTypes: [
    "auth",
    "dashboard",
    "bookings",
    "appeals",
    "agencies",
    "loyalty",
    "events",
    "academy",
    "support",
    "vendors",
    "experiences",
    "rewards",
    "redemptions",
    "campaigns",
    "notifications",
    "finance",
    "reports",
    "settings",
    "team",
    "audit",
  ],
  baseQuery: baseQueryWithRefreshToken,
  endpoints: () => ({}),
});

/** Builds a query string, skipping empty values. */
export function qs(params: Record<string, string | number | boolean | null | undefined> = {}) {
  const search = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null && v !== "") search.set(k, String(v));
  const s = search.toString();
  return s ? `?${s}` : "";
}

/** A fresh UUID for `Idempotency-Key` on miles and money writes. Create once per user intent; reuse on retry. */
export const newIdempotencyKey = () => crypto.randomUUID();
