import { baseApi, qs, type ApiResponse } from "./baseApi";

/* ---------- Response shapes (from main's src/features/admin/bookings/api.ts) ---------- */

export type ApiEvidence = { url: string; name?: string };

export type BookingClaim = {
  id: string;
  publicId: string;
  status: string;
  title: string;
  supplierReference?: string;
  startDate?: string | null;
  endDate?: string | null;
  nights?: number | null;
  amountMinor: number;
  currency: string;
  amountEurMinor: number;
  estimatedMiles: number;
  awardedMiles: number;
  waitingDays: number | null;
  isOverdue: boolean;
  createdAt: string;
  reminders?: { count: number; lastAt: string | null; adminCount: number; adminLastAt: string | null };
  partnerInfo?: { name: string } | null;
  categoryInfo?: { name: string } | null;
  agent?: { name: string; agencyName: string | null; country?: string | null } | null;
  calc?: { miles: number; contributionEurMinor: number; ratePct: number; milesPerEur: number } | null;
  evidence?: ApiEvidence[];
};

export type BookingTab = "overdue" | "awaiting" | "confirmed";

/** `meta.summary.tabs` on the claims list: totals for every tab, not only the one paged. */
export type BookingTabCounts = Partial<Record<BookingTab | "appeals", number>>;

export type AppealRecord = {
  id: string;
  claim: {
    id: string;
    publicId: string;
    status: string;
    amountMinor: number;
    currency: string;
    awardedMiles: number;
    partner?: { name: string } | null;
    timeline?: { type: string; at: string; note?: string }[];
    rejection?: { reasonCode?: string; details?: string; at?: string; evidence?: ApiEvidence[] } | null;
  };
  agent: { name: string; agencyName: string | null };
  reason: string;
  message?: string;
  status: string;
  decision: "for_agent" | "for_supplier" | "custom" | null;
  dueAt: string | null;
  createdAt: string;
  attachments?: ApiEvidence[];
};

export type ReversalStatusKey = "to_process" | "partly_recovered" | "completed";

export type ReversalRecord = {
  claimId: string;
  claimPublicId: string;
  supplier: { name: string } | null;
  agent: { name: string; agencyName?: string | null } | null;
  cancelledAt: string | null;
  issuedMiles: number;
  recoveredMiles: number;
  status: ReversalStatusKey;
  shortfall: { id: string; status: string } | null;
};

export type ReversalSummary = { toProcess?: number; partlyRecovered?: number; completed?: number };

export type PartnerOption = { id?: string; _id?: string; name: string; supplier?: string };

type BulkApproveResult = {
  results: { id: string; ok: boolean; awardedMiles?: number; error?: string }[];
  summary: { approved: number; failed: number; milesAwarded: number };
};

export type AppealDecisionKind = "for_agent" | "for_supplier" | "custom";

type ListArgs = { page?: number; limit?: number; searchTerm?: string };

const bookingsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getBookingClaims: builder.query<
      ApiResponse<BookingClaim[]>,
      ListArgs & { tab: BookingTab; supplier?: string }
    >({
      query: (args) => `/admin/booking-claims${qs(args)}`,
      providesTags: ["bookings"],
    }),
    getBookingClaim: builder.query<ApiResponse<BookingClaim>, string>({
      query: (id) => `/admin/booking-claims/${encodeURIComponent(id)}`,
      providesTags: ["bookings"],
    }),
    /** Active partners for the supplier filter. */
    getBookingSupplierOptions: builder.query<ApiResponse<PartnerOption[]>, void>({
      query: () => `/admin/partners${qs({ status: "active", limit: 100, sort: "name" })}`,
      providesTags: ["vendors"],
    }),
    getAppeals: builder.query<ApiResponse<AppealRecord[]>, ListArgs>({
      query: (args) => `/admin/appeals${qs({ status: "pending", ...args })}`,
      providesTags: ["appeals"],
    }),
    getAppeal: builder.query<ApiResponse<AppealRecord>, string>({
      query: (id) => `/admin/appeals/${encodeURIComponent(id)}`,
      providesTags: ["appeals"],
    }),
    getReversals: builder.query<ApiResponse<ReversalRecord[]>, ListArgs & { status?: ReversalStatusKey }>({
      query: (args) => `/admin/reversals${qs(args)}`,
      providesTags: ["bookings", "loyalty"],
    }),

    /** Confirm reservations on the supplier's behalf. */
    bulkApproveBookings: builder.mutation<
      ApiResponse<BulkApproveResult>,
      { ids: string[]; reason: string; idempotencyKey: string }
    >({
      query: ({ ids, reason, idempotencyKey }) => ({
        url: "/admin/booking-claims/bulk-approve",
        method: "POST",
        body: { ids, reason },
        headers: { "Idempotency-Key": idempotencyKey },
      }),
      invalidatesTags: ["bookings", "loyalty", "dashboard"],
    }),
    requestBookingCorrection: builder.mutation<
      ApiResponse<unknown>,
      { id: string; reasonCode: string; details?: string; correctedAmountMinor?: number }
    >({
      query: ({ id, ...body }) => ({
        url: `/admin/booking-claims/${encodeURIComponent(id)}/request-correction`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["bookings", "dashboard"],
    }),
    rejectBooking: builder.mutation<ApiResponse<unknown>, { id: string; reason: string }>({
      query: ({ id, reason }) => ({
        url: `/booking-claims/${encodeURIComponent(id)}/reject`,
        method: "POST",
        body: { reasonCode: "other", details: reason },
      }),
      invalidatesTags: ["bookings", "dashboard"],
    }),
    remindSupplier: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({ url: `/admin/booking-claims/${encodeURIComponent(id)}/remind`, method: "POST", body: {} }),
      invalidatesTags: ["bookings"],
    }),
    decideAppeal: builder.mutation<
      ApiResponse<unknown>,
      { id: string; decision: AppealDecisionKind; decisionNote: string; awardedAmountMinor?: number }
    >({
      query: ({ id, ...body }) => ({ url: `/admin/appeals/${encodeURIComponent(id)}`, method: "PATCH", body }),
      invalidatesTags: ["appeals", "bookings", "loyalty", "dashboard"],
    }),
    requestAppealEvidence: builder.mutation<ApiResponse<unknown>, { id: string; question: string }>({
      query: ({ id, question }) => ({
        url: `/admin/appeals/${encodeURIComponent(id)}/request-evidence`,
        method: "POST",
        body: { question },
      }),
      invalidatesTags: ["appeals", "dashboard"],
    }),
    /** Closes the open shortfall behind a reversal by writing it off. */
    processReversal: builder.mutation<ApiResponse<unknown>, string>({
      query: (shortfallId) => ({
        url: `/admin/shortfalls/${encodeURIComponent(shortfallId)}/resolve`,
        method: "POST",
        body: { resolution: "write_off" },
      }),
      invalidatesTags: ["bookings", "loyalty", "dashboard"],
    }),
  }),
});

export const {
  useGetBookingClaimsQuery,
  useGetBookingClaimQuery,
  useGetBookingSupplierOptionsQuery,
  useGetAppealsQuery,
  useGetAppealQuery,
  useGetReversalsQuery,
  useBulkApproveBookingsMutation,
  useRequestBookingCorrectionMutation,
  useRejectBookingMutation,
  useRemindSupplierMutation,
  useDecideAppealMutation,
  useRequestAppealEvidenceMutation,
  useProcessReversalMutation,
} = bookingsApi;
