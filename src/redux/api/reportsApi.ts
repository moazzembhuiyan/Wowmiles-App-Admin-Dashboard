import { baseApi, type ApiResponse } from "./baseApi";

export type AgenciesReport = {
  totals: { agencies: number; newAgencies: number; activeAgencies: number; agents: number; newAgents: number; verifiedAgents: number };
  top: { agencyName: string; agents: number; approvedBookings: number; bookingAmountEurMinor: number; milesEarned: number }[];
};

export type VendorsReport = {
  totals: {
    suppliers: number;
    activeSuppliers: number;
    approvedClaims: number;
    bookingAmountEurMinor: number;
    milesIssued: number;
    avgResponseDays: number;
    overdueNow: number;
  };
  top: { name: string; approvedClaims: number; bookingAmountEurMinor: number; milesIssued: number; avgResponseDays: number; overdueNow: number }[];
};

export type LoyaltyReport = {
  totals: {
    issued: number;
    redeemed: number;
    reversed: number;
    adjustedIn: number;
    adjustedOut: number;
    redeemedPct: number;
    issuedEurMinor: number;
    redeemedEurMinor: number;
  };
  outstanding: { miles: number; eurMinor: number };
  byMonth: { month: string; issued: number; redeemed: number; reversed: number; adjustedIn: number; adjustedOut: number; net: number }[];
};

export type EngagementReport = {
  totals: {
    activeAgents: number;
    claimsSubmitted: number;
    coursesCompleted: number;
    eventsAttended: number;
    posts: number;
    redemptions: number;
    supportTickets: number;
  };
  byMonth: {
    month: string;
    activeAgents: number;
    claimsSubmitted: number;
    coursesCompleted: number;
    eventsAttended: number;
    redemptions: number;
    supportTickets: number;
  }[];
};

/** Backend report names. The CSV export is the same path with `?format=csv`. */
export type ReportSlug = "agencies" | "vendors" | "loyalty" | "engagement";

const reportsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAgenciesReport: builder.query<ApiResponse<AgenciesReport>, void>({
      query: () => "/admin/analytics/agencies",
      providesTags: ["reports"],
    }),
    getVendorsReport: builder.query<ApiResponse<VendorsReport>, void>({
      query: () => "/admin/analytics/vendors",
      providesTags: ["reports"],
    }),
    getLoyaltyReport: builder.query<ApiResponse<LoyaltyReport>, void>({
      query: () => "/admin/analytics/loyalty",
      providesTags: ["reports"],
    }),
    getEngagementReport: builder.query<ApiResponse<EngagementReport>, void>({
      query: () => "/admin/analytics/engagement",
      providesTags: ["reports"],
    }),
  }),
});

export const {
  useGetAgenciesReportQuery,
  useGetVendorsReportQuery,
  useGetLoyaltyReportQuery,
  useGetEngagementReportQuery,
} = reportsApi;
