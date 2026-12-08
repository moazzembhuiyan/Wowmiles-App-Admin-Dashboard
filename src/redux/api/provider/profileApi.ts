import { baseApi, type ApiResponse } from "../baseApi";

export type ProviderProfile = {
  legalName: string;
  tradingName: string;
  country: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  address: { city: string } | null;
  website: string;
  description: string;
};

export type ProviderProfileBody = {
  tradingName: string;
  country: string;
  contactPhone: string;
  contactEmail: string;
  address: { city: string };
  website: string;
  description: string;
};

const providerProfileApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getProviderProfile: builder.query<ApiResponse<ProviderProfile>, void>({
      query: () => "/provider/profile",
      providesTags: ["settings"],
    }),
    updateProviderProfile: builder.mutation<ApiResponse<ProviderProfile>, ProviderProfileBody>({
      query: (body) => ({ url: "/provider/profile", method: "PATCH", body }),
      invalidatesTags: ["settings"],
    }),
  }),
});

export const { useGetProviderProfileQuery, useUpdateProviderProfileMutation } = providerProfileApi;
