import { baseApi, type ApiResponse } from "../baseApi";

/** One month of supplier activity. `bookingAmountEur` is in major units (euros), not cents. */
export type ApiStatement = {
  /** "2026-10" */
  month: string;
  approvedClaims: number;
  bookingAmountEur: number;
  milesIssued: number;
  milesReversed: number;
};

const vendorCommissionsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getSupplierStatements: builder.query<ApiResponse<ApiStatement[]>, void>({
      query: () => "/supplier/statements",
      providesTags: ["finance"],
    }),
  }),
});

export const { useGetSupplierStatementsQuery } = vendorCommissionsApi;
