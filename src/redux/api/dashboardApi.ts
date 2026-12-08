import { baseApi, type ApiResponse } from "./baseApi";

export type AdminOverview = {
  miles: {
    issued: number;
    redeemed: number;
    pending: number;
    redeemedPct: number;
    issuedEurMinor: number;
    pendingEurMinor: number;
    outstanding: number;
    outstandingEurMinor: number;
  };
  inDebit: { wallets: number; miles: number };
  awaitingSupplier: { count: number; overdue: number; overdueDays: number; oldestWaitingDays: number };
  agencies: { toVerify: { count: number; oldestWaitingDays: number } };
  campaigns: { active: number; pendingApproval: number };
  attention: { key: string; severity: "high" | "medium" | "low"; count: number; oldestAt: string | null }[];
};

/** Badge counts for the sidebar. */
export type AdminCounts = Record<string, number>;

const dashboardApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAdminOverview: builder.query<ApiResponse<AdminOverview>, void>({
      query: () => "/admin/overview",
      providesTags: ["dashboard"],
    }),
    getAdminCounts: builder.query<ApiResponse<AdminCounts>, void>({
      query: () => "/admin/counts",
      providesTags: ["dashboard"],
    }),
  }),
});

export const { useGetAdminOverviewQuery, useGetAdminCountsQuery } = dashboardApi;
