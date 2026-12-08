import { baseApi, qs, type ApiResponse } from "../baseApi";

/** An agency in the supplier's network (`GET /supplier/network`). */
export type ApiNetworkAgency = {
  agencyKey: string;
  agencyName: string;
  country: string | null;
  agentsCount: number;
  bestTier: string | null;
  status: string;
  approvedClaims: number;
  bookingsEurMinor: number;
  milesIssued: number;
  lastBookingAt: string | null;
};

export type ApiNetworkAgencyDetail = ApiNetworkAgency & {
  totals: {
    claims: number;
    approvedClaims: number;
    rejectedClaims: number;
    bookingsEurMinor: number;
    milesIssued: number;
    contributionEurMinor: number;
  };
  agents: { id: string; name: string; tier: string; approvedClaims: number; milesIssued: number }[];
  byMonth: { month: string; approvedClaims: number; bookingsEurMinor: number; milesIssued: number }[];
  recentClaims: { publicId: string; title: string; status: string; amountEurMinor: number; createdAt: string }[];
};

const vendorNetworkApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getSupplierNetwork: builder.query<ApiResponse<ApiNetworkAgency[]>, { page?: number; limit?: number; searchTerm?: string }>({
      query: (args) => `/supplier/network${qs(args)}`,
      providesTags: ["agencies"],
    }),
    getSupplierNetworkAgency: builder.query<ApiResponse<ApiNetworkAgencyDetail>, string>({
      query: (key) => `/supplier/network/${encodeURIComponent(key)}`,
      providesTags: ["agencies"],
    }),
  }),
});

export const { useGetSupplierNetworkQuery, useGetSupplierNetworkAgencyQuery } = vendorNetworkApi;
