import { baseApi, qs, type ApiResponse } from "./baseApi";

export type ApiProvider = {
  id: string;
  name: string;
  status: "pending" | "active" | "blocked";
  profile: { legalName: string; tradingName: string; country: string };
  agreement: { commissionPct: number } | null;
  rewards: { live: number; total: number };
  awaitingCount: number;
  /** Settlement due, euro minor units. */
  dueMinor: number;
};

export type ProviderListParams = { page: number; limit: number; searchTerm?: string };

export type ProviderInviteBody = { name: string; email: string; countryCode: string; phone: string };

export type ProviderProfileBody = {
  legalName: string;
  tradingName: string;
  country: string;
  contactEmail: string;
  website?: string;
};

export type ProviderAgreementBody = {
  commissionPct: number;
  settlementBase: "settle_rate";
  paymentTermsDays: number;
  startsAt: string;
  renewsAt: string;
  cancellationMatrix: unknown[];
};

const experiencesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAdminProviders: builder.query<ApiResponse<ApiProvider[]>, ProviderListParams>({
      query: (params) => `/admin/providers${qs(params)}`,
      providesTags: ["experiences"],
    }),
    /** Pausing blocks the provider's account; resuming makes it active again. */
    setProviderPaused: builder.mutation<ApiResponse<unknown>, { id: string; paused: boolean }>({
      query: ({ id, paused }) => ({
        url: `/users/${encodeURIComponent(id)}`,
        method: "PATCH",
        body: paused ? { status: "blocked", reason: "Paused from the admin dashboard" } : { status: "active" },
      }),
      invalidatesTags: ["experiences"],
    }),
    inviteProvider: builder.mutation<ApiResponse<{ id?: string; _id?: string }>, ProviderInviteBody>({
      query: (body) => ({ url: "/users/providers/invite", method: "POST", body }),
      invalidatesTags: ["experiences"],
    }),
    updateProviderProfile: builder.mutation<ApiResponse<unknown>, { id: string; body: ProviderProfileBody }>({
      query: ({ id, body }) => ({ url: `/admin/providers/${encodeURIComponent(id)}/profile`, method: "PATCH", body }),
      invalidatesTags: ["experiences"],
    }),
    putProviderAgreement: builder.mutation<ApiResponse<unknown>, { id: string; body: ProviderAgreementBody }>({
      query: ({ id, body }) => ({ url: `/admin/providers/${encodeURIComponent(id)}/agreement`, method: "PUT", body }),
      invalidatesTags: ["experiences"],
    }),
  }),
});

export const {
  useGetAdminProvidersQuery,
  useSetProviderPausedMutation,
  useInviteProviderMutation,
  useUpdateProviderProfileMutation,
  usePutProviderAgreementMutation,
} = experiencesApi;
