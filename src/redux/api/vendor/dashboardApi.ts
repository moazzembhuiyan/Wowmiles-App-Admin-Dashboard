import { baseApi, type ApiResponse } from "../baseApi";

export type SupplierDashboard = {
  month: string;
  partner: { name: string; status: string; ratePct: number } | null;
  toConfirm: {
    count: number;
    items: {
      id: string;
      publicId: string;
      title: string;
      amountEurMinor: number;
      miles: number;
      agent: { agencyName: string | null };
      awaitingSince: string;
    }[];
  };
  trackedSales: { amountEurMinor: number; changePct: number | null };
  contribution: { eurMinor: number };
  milesIssued: { miles: number; valueEurMinor: number };
  activeCampaign: {
    title: string;
    endsAt: string;
    budgetEurMinor: number | null;
    spentEurMinor: number | null;
    usedPct: number | null;
  } | null;
};

const vendorDashboardApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getSupplierDashboard: builder.query<ApiResponse<SupplierDashboard>, void>({
      query: () => "/supplier/dashboard",
      providesTags: ["dashboard"],
    }),
  }),
});

export const { useGetSupplierDashboardQuery } = vendorDashboardApi;
