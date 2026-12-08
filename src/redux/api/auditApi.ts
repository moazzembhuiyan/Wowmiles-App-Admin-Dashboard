import { baseApi, qs, type ApiResponse } from "./baseApi";

export type AuditGroup = "loyalty" | "finance" | "accounts" | "other";

export type ApiAuditEvent = {
  id: string;
  publicId: string | null;
  createdAt: string;
  group: AuditGroup;
  action: string;
  entityType: string;
  entityId: string;
  entityLabel?: string | null;
  actor: { id: string; name: string | null; role: string; adminRole: string | null } | null;
  reason?: string | null;
  appliesFrom: string | null;
  before: unknown;
  after: unknown;
};

type ListArgs = { page: number; limit: number; group?: string; actor?: string };

const auditApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /** `meta.summary.tabs` carries the per-group totals: `{ all, loyalty, finance, accounts }`. */
    getAuditEvents: builder.query<ApiResponse<ApiAuditEvent[]>, ListArgs>({
      query: (args) => `/admin/audit-events${qs(args)}`,
      providesTags: ["audit"],
    }),

    getAuditEvent: builder.query<ApiResponse<ApiAuditEvent>, string>({
      query: (id) => `/admin/audit-events/${encodeURIComponent(id)}`,
      providesTags: ["audit"],
    }),
  }),
});

export const { useGetAuditEventsQuery, useGetAuditEventQuery } = auditApi;
