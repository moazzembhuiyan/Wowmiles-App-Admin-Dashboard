import { baseApi, type ApiResponse } from "./baseApi";

export type CategoryRates = {
  milesPerEur: number;
  defaultRatePct: number;
  categories: {
    id: string;
    name: string;
    isActive: boolean;
    defaultEarnPer1000Eur: number | null;
    defaultRatePct: number | null;
    partnersUsing: number;
    partners: number;
  }[];
};

const financeApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /** Category default commission rates. Shown on Finance > Commissions and Settings > Categories. */
    getCategoryRates: builder.query<ApiResponse<CategoryRates>, void>({
      query: () => "/admin/category-rates",
      providesTags: ["finance", "settings"],
    }),

    /** `earnPer1000Eur` is miles per EUR 1,000 booked. */
    setCategoryRate: builder.mutation<ApiResponse<unknown>, { id: string; earnPer1000Eur: number; reason: string }>({
      query: ({ id, earnPer1000Eur, reason }) => ({
        url: `/admin/category-rates/${id}`,
        method: "PUT",
        body: { earnPer1000Eur, reason },
      }),
      invalidatesTags: ["finance", "settings"],
    }),
  }),
});

export const { useGetCategoryRatesQuery, useSetCategoryRateMutation } = financeApi;
