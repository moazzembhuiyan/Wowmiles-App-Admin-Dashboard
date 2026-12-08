import { baseApi, qs, type ApiResponse } from "./baseApi";

/** `GET /kyc` row: one agency's verification submission. */
export type ApiKyc = {
  id?: string;
  _id?: string;
  user: { _id?: string; id?: string; name: string; email: string | null; country?: string | null; status?: string | null } | null;
  agencyName: string;
  verification: {
    method: string;
    documentNumber: string;
    status: string;
    submittedAt?: string;
    documentUrl?: string;
  };
  agentCount: number;
  createdAt: string;
};

/** `GET /admin/agents` row: one consultant (agent). */
export type ApiAgent = {
  id: string;
  name: string;
  email: string;
  status: "active" | "blocked" | "pending";
  agency: { name: string; kycStatus: string; verifiedAt?: string | null } | null;
  tier: { key: string; name: string } | null;
  points: number;
  bookings: { approved: number; total: number };
  miles: { available: number };
  joinedAt: string;
};

export type ApiAgentDetail = Omit<ApiAgent, "bookings" | "miles"> & {
  bookings: { byStatus: Record<string, number> };
  wallet: { available: number } | null;
  eventsAttended: number;
  coursesCompleted: number;
};

/** `GET /kyc` `tab` value. `awaiting` = pending + needs_document. */
export type KycTab = "awaiting" | "approved" | "rejected";

export type AgenciesQuery = { page: number; limit: number; tab: KycTab; method?: string; searchTerm?: string };
export type ConsultantsQuery = { page: number; limit: number; bucket: string; tier?: string; searchTerm?: string };

export type KycStatusBody =
  | { status: "approved" }
  | { status: "rejected"; rejectedReason: string }
  | { status: "needs_document"; note: string };

export type UserStatusBody = { status: "blocked"; reason: string } | { status: "active" };

const agenciesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAgencies: builder.query<ApiResponse<ApiKyc[]>, AgenciesQuery>({
      query: ({ page, limit, tab, method, searchTerm }) =>
        `/kyc${qs({ page, limit, searchTerm, role: "agent", tab, "verification.method": method })}`,
      providesTags: ["agencies"],
    }),
    getAgency: builder.query<ApiResponse<ApiKyc>, string>({
      query: (id) => `/kyc/${encodeURIComponent(id)}`,
      providesTags: ["agencies"],
    }),
    updateKycStatus: builder.mutation<ApiResponse<unknown>, { id: string; body: KycStatusBody }>({
      query: ({ id, body }) => ({ url: `/kyc/status/${id}`, method: "PATCH", body }),
      invalidatesTags: ["agencies", "dashboard"],
    }),
    getConsultants: builder.query<ApiResponse<ApiAgent[]>, ConsultantsQuery>({
      query: ({ page, limit, bucket, tier, searchTerm }) => `/admin/agents${qs({ page, limit, searchTerm, bucket, tier })}`,
      providesTags: ["agencies"],
    }),
    getConsultant: builder.query<ApiResponse<ApiAgentDetail>, string>({
      query: (id) => `/admin/agents/${encodeURIComponent(id)}`,
      providesTags: ["agencies"],
    }),
    getConsultantSuspendImpact: builder.query<ApiResponse<{ pendingBookings: number }>, string>({
      query: (id) => `/admin/agents/${encodeURIComponent(id)}/suspend-impact`,
      providesTags: ["agencies"],
    }),
    /** Suspends (blocks) or reinstates a user account: an agency's primary contact or a consultant. */
    updateUserStatus: builder.mutation<ApiResponse<unknown>, { id: string; body: UserStatusBody }>({
      query: ({ id, body }) => ({ url: `/users/${id}`, method: "PATCH", body }),
      invalidatesTags: ["agencies"],
    }),
  }),
});

export const {
  useGetAgenciesQuery,
  useGetAgencyQuery,
  useUpdateKycStatusMutation,
  useGetConsultantsQuery,
  useGetConsultantQuery,
  useGetConsultantSuspendImpactQuery,
  useUpdateUserStatusMutation,
} = agenciesApi;
