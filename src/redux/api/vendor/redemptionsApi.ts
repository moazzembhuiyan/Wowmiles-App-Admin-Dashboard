import { baseApi, qs, type ApiResponse } from "../baseApi";

/** A redemption that spent miles this supplier funded (`GET /supplier/redemptions`). */
export type ApiSupplierRedemption = {
  publicId: string;
  status: string;
  createdAt: string;
  reward: { title: string };
  agent: { name: string; agencyName: string | null; tier: string | null };
  totalMiles: number;
  fundedMiles: number;
  fundedValueEurMinor: number;
};

/** `meta.summary` of the list. */
export type SupplierRedemptionSummary = {
  redemptions?: number;
  fundedMiles?: number;
  fundedValueEurMinor?: number;
  refundedMiles?: number;
};

const vendorRedemptionsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getSupplierRedemptions: builder.query<ApiResponse<ApiSupplierRedemption[]>, { page?: number; limit?: number; searchTerm?: string }>({
      query: (args) => `/supplier/redemptions${qs(args)}`,
      providesTags: ["redemptions"],
    }),
  }),
});

export const { useGetSupplierRedemptionsQuery } = vendorRedemptionsApi;
