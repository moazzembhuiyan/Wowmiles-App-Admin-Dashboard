import { baseApi, qs, type ApiResponse } from "../baseApi";

/** A booking claim as the supplier sees it (`/supplier/booking-claims`). */
export type ApiClaim = {
  id: string;
  publicId: string;
  title: string;
  supplierReference?: string;
  productType?: string;
  service?: { name: string } | null;
  startDate?: string;
  endDate?: string;
  amountEurMinor: number;
  status: string;
  createdAt: string;
  verifyBy?: string | null;
  daysLeft?: number | null;
  agent?: { name: string; agencyName: string | null; tier: string | null } | null;
  history?: { reservationsWithYou12m: number; rejectedBefore: number };
  calc?: { ratePct: number; miles: number; contributionEurMinor: number };
  proofOfPayment?: { amountMinor?: number; paidOn?: string; cardLast4?: string } | null;
};

export type SupplierClaimsArgs = {
  tab: "awaiting" | "confirmed" | "rejected" | "cancelled" | "all";
  page?: number;
  limit?: number;
  searchTerm?: string;
};

export type RejectBody = {
  reasonCode: string;
  details?: string;
  evidence?: { url: string; name: string; size: number }[];
  correctAmount?: number;
};

export type BulkApproveResult = { results: { id: string; ok: boolean; error?: string }[] };

const vendorReservationsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getSupplierClaims: builder.query<ApiResponse<ApiClaim[]>, SupplierClaimsArgs>({
      query: (args) => `/supplier/booking-claims${qs(args)}`,
      providesTags: ["bookings"],
    }),
    getSupplierClaim: builder.query<ApiResponse<ApiClaim>, string>({
      query: (id) => `/supplier/booking-claims/${id}`,
      providesTags: ["bookings"],
    }),
    approveSupplierClaim: builder.mutation<ApiResponse<unknown>, { id: string; note?: string }>({
      query: ({ id, note }) => ({ url: `/booking-claims/${id}/approve`, method: "POST", body: note ? { note } : {} }),
      invalidatesTags: ["bookings", "dashboard"],
    }),
    rejectSupplierClaim: builder.mutation<ApiResponse<unknown>, { id: string; body: RejectBody }>({
      query: ({ id, body }) => ({ url: `/booking-claims/${id}/reject`, method: "POST", body }),
      invalidatesTags: ["bookings", "dashboard"],
    }),
    bulkApproveSupplierClaims: builder.mutation<ApiResponse<BulkApproveResult>, string[]>({
      query: (ids) => ({ url: "/supplier/booking-claims/bulk-approve", method: "POST", body: { ids } }),
      invalidatesTags: ["bookings", "dashboard"],
    }),
  }),
});

export const {
  useGetSupplierClaimsQuery,
  useGetSupplierClaimQuery,
  useApproveSupplierClaimMutation,
  useRejectSupplierClaimMutation,
  useBulkApproveSupplierClaimsMutation,
} = vendorReservationsApi;
