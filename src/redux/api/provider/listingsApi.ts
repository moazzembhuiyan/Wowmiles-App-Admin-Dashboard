import { baseApi, qs, type ApiResponse } from "../baseApi";

/** What the agent must send when redeeming; only allowed for listings the provider confirms. */
export type RequiredInfo = {
  preferredDate: boolean;
  secondChoiceDate: boolean;
  endDate: boolean;
  guests: boolean;
  pickup: boolean;
  notes: boolean;
};

export type Fulfilment = "provider_confirm" | "instant_voucher";

/** A provider's reward (shown as a "listing" in the portal). Money in minor units. */
export type ProviderReward = {
  id: string;
  publicId: string;
  title: string;
  description: string;
  category: string;
  fulfilment: string;
  status: string;
  reviewNote: string;
  location: string;
  durationMinutes: number | null;
  included: string[];
  notIncluded: string[];
  cancellationPolicy: { freeCancelHours: number; text: string };
  requiredInfo: RequiredInfo;
  milesPrice: number;
  proposedMilesPrice: number | null;
  settleMinor: number;
  canPause: boolean;
  canResume: boolean;
};

/** Body for create and update. Never contains prices other than the suggestion. */
export type ProviderRewardBody = {
  title: string;
  category: string;
  description: string;
  location: string;
  durationMinutes: number | null;
  included: string[];
  notIncluded: string[];
  cancellationPolicy: { freeCancelHours: number; text: string };
  requiredInfo: RequiredInfo;
  proposedMilesPrice: number | null;
};

export type ProviderAvailability = {
  timezone: string;
  weekly: { day: string; open: boolean }[];
  capacityPerDay: number | null;
  noticeHours: number;
  maxAdvanceDays: number;
  blockedDates: { date: string; reason: string }[];
};

const providerListingsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /** Every listing the provider owns (archived ones are not listed). */
    getProviderRewards: builder.query<ApiResponse<ProviderReward[]>, void>({
      query: () => `/provider/rewards${qs({ limit: 100 })}`,
      providesTags: ["rewards"],
    }),
    createProviderReward: builder.mutation<ApiResponse<{ id: string }>, ProviderRewardBody & { fulfilment: Fulfilment }>({
      query: (body) => ({ url: "/provider/rewards", method: "POST", body }),
      invalidatesTags: ["rewards"],
    }),
    updateProviderReward: builder.mutation<ApiResponse<unknown>, { id: string; body: ProviderRewardBody }>({
      query: ({ id, body }) => ({ url: `/provider/rewards/${id}`, method: "PATCH", body }),
      invalidatesTags: ["rewards"],
    }),
    submitProviderReward: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({ url: `/provider/rewards/${id}/submit`, method: "POST" }),
      invalidatesTags: ["rewards"],
    }),
    deleteProviderReward: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({ url: `/provider/rewards/${id}`, method: "DELETE" }),
      invalidatesTags: ["rewards"],
    }),
    pauseProviderReward: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({ url: `/provider/rewards/${id}/pause`, method: "POST" }),
      invalidatesTags: ["rewards"],
    }),
    resumeProviderReward: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({ url: `/provider/rewards/${id}/resume`, method: "POST" }),
      invalidatesTags: ["rewards"],
    }),
    getProviderAvailability: builder.query<ApiResponse<ProviderAvailability>, void>({
      query: () => "/provider/availability",
      providesTags: ["settings"],
    }),
    saveProviderAvailability: builder.mutation<ApiResponse<unknown>, ProviderAvailability>({
      query: (body) => ({ url: "/provider/availability", method: "PUT", body }),
      invalidatesTags: ["settings", "rewards"],
    }),
  }),
});

export const {
  useGetProviderRewardsQuery,
  useCreateProviderRewardMutation,
  useUpdateProviderRewardMutation,
  useSubmitProviderRewardMutation,
  useDeleteProviderRewardMutation,
  usePauseProviderRewardMutation,
  useResumeProviderRewardMutation,
  useGetProviderAvailabilityQuery,
  useSaveProviderAvailabilityMutation,
} = providerListingsApi;
