import { baseApi, qs, type ApiResponse } from "../baseApi";

/** A redemption as the provider sees it. `request`, `agreed`, `changeRequest` and `dispute` come with the detail call. */
export type ProviderRedemption = {
  id: string;
  publicId: string;
  status: string;
  reward: { title: string };
  agent: { name: string; agencyName: string | null };
  miles: number;
  guestCount: number;
  preferredDate: string | null;
  respondBy: string | null;
  providerDeadline: string | null;
  createdAt: string;
  request?: {
    preferredDate: string | null;
    secondChoiceDate: string | null;
    guests: { name: string }[];
    pickup: string;
    notes: string;
  } | null;
  agreed?: {
    included: string[];
    notIncluded: string[];
    cancellationPolicy: { freeCancelHours: number; text: string } | null;
    settleMinor: number | null;
  };
  changeRequest?: { status: string } | null;
  dispute?: { status: string; reasonCode: string; details: string } | null;
};

export type ProviderRedemptionsParams = { page?: number; limit?: number; tab?: string; searchTerm?: string };

export type ConfirmRedemptionBody = { providerReference?: string; meetingPoint?: string; bringNotes?: string };

type Keyed<T> = { id: string; body: T; idempotencyKey: string };

const providerRequestsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getProviderRedemptions: builder.query<ApiResponse<ProviderRedemption[]>, ProviderRedemptionsParams>({
      query: (params) => `/provider/redemptions${qs(params)}`,
      providesTags: ["redemptions"],
    }),
    getProviderRedemption: builder.query<ApiResponse<ProviderRedemption>, string>({
      query: (id) => `/provider/redemptions/${id}`,
      providesTags: ["redemptions"],
    }),
    confirmProviderRedemption: builder.mutation<ApiResponse<unknown>, Keyed<ConfirmRedemptionBody>>({
      query: ({ id, body, idempotencyKey }) => ({
        url: `/provider/redemptions/${id}/confirm`,
        method: "POST",
        body,
        headers: { "Idempotency-Key": idempotencyKey },
      }),
      invalidatesTags: ["redemptions", "finance"],
    }),
    declineProviderRedemption: builder.mutation<ApiResponse<unknown>, Keyed<{ reason: string }>>({
      query: ({ id, body, idempotencyKey }) => ({
        url: `/provider/redemptions/${id}/decline`,
        method: "POST",
        body,
        headers: { "Idempotency-Key": idempotencyKey },
      }),
      invalidatesTags: ["redemptions"],
    }),
    requestProviderRedemptionChange: builder.mutation<ApiResponse<unknown>, { id: string; message: string }>({
      query: ({ id, message }) => ({ url: `/provider/redemptions/${id}/request-change`, method: "POST", body: { message } }),
      invalidatesTags: ["redemptions"],
    }),
    markProviderRedemptionAttended: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({ url: `/provider/redemptions/${id}/attended`, method: "POST", body: {} }),
      invalidatesTags: ["redemptions", "finance"],
    }),
    disputeProviderRedemption: builder.mutation<ApiResponse<unknown>, { id: string; details: string }>({
      query: ({ id, details }) => ({
        url: `/provider/redemptions/${id}/dispute`,
        method: "POST",
        body: { reasonCode: "no_show", details },
      }),
      invalidatesTags: ["redemptions", "finance"],
    }),
  }),
});

export const {
  useGetProviderRedemptionsQuery,
  useGetProviderRedemptionQuery,
  useConfirmProviderRedemptionMutation,
  useDeclineProviderRedemptionMutation,
  useRequestProviderRedemptionChangeMutation,
  useMarkProviderRedemptionAttendedMutation,
  useDisputeProviderRedemptionMutation,
} = providerRequestsApi;
