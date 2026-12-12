import { baseApi, qs, type ApiResponse } from "./baseApi";

export type ApiRewardStatus = "draft" | "submitted" | "approved" | "rejected" | "published" | "paused" | "archived";

export type ApiReward = {
  id: string;
  title: string;
  category: string;
  fulfilment: string;
  status: ApiRewardStatus;
  milesPrice: number;
  costMinor: number;
  stock: number | null;
  redeemedCount: number;
  minTier?: string | null;
  allowMilesCash?: boolean;
};

/** Body for create and update. Category, fulfilment and tier are backend keys. */
export type RewardBody = {
  title: string;
  category: string;
  fulfilment: string;
  milesPrice: number;
  cashValueMinor: number;
  costMinor: number;
  allowMilesCash: boolean;
  stock: number | null;
  minTier: string | null;
};

export type DisputeOutcome = "refund" | "settle" | "reject";

export type ApiRedemption = {
  id: string;
  publicId: string;
  status: string;
  reward: { title: string; category: string; fulfilment: string };
  agent: { name: string; agencyName: string };
  miles: number;
  cashMinor: number;
  createdAt?: string;
  agreed?: { settleMinor: number | null };
  voucher?: { code: string; validUntil: string | null } | null;
  dispute?: {
    status: "open" | "resolved";
    reasonCode: string;
    details?: string;
    openedAt?: string;
    outcome?: DisputeOutcome | null;
    note?: string;
  } | null;
};

export type RedemptionTab = "all" | "disputed";

export type RedemptionListArgs = { page: number; limit: number; tab: RedemptionTab; searchTerm?: string };

const rewardsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /* ------------------------------- catalogue ------------------------------- */
    getRewards: builder.query<ApiResponse<ApiReward[]>, void>({
      query: () => `/admin/rewards${qs({ limit: 100 })}`,
      providesTags: ["rewards"],
    }),
    getReward: builder.query<ApiResponse<ApiReward>, string>({
      query: (id) => `/admin/rewards/${id}`,
      providesTags: ["rewards"],
    }),
    /** The response is the stored document: `_id`, not the `id` the list endpoint returns. */
    createReward: builder.mutation<ApiResponse<{ id?: string; _id?: string }>, RewardBody>({
      query: (body) => ({ url: "/admin/rewards", method: "POST", body }),
      invalidatesTags: ["rewards"],
    }),
    updateReward: builder.mutation<ApiResponse<unknown>, { id: string; body: RewardBody }>({
      query: ({ id, body }) => ({ url: `/admin/rewards/${id}`, method: "PATCH", body }),
      invalidatesTags: ["rewards"],
    }),
    publishReward: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({ url: `/admin/rewards/${id}/publish`, method: "POST" }),
      invalidatesTags: ["rewards"],
    }),
    pauseReward: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({ url: `/admin/rewards/${id}/pause`, method: "POST" }),
      invalidatesTags: ["rewards"],
    }),
    duplicateReward: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({ url: `/admin/rewards/${id}/duplicate`, method: "POST" }),
      invalidatesTags: ["rewards"],
    }),
    archiveReward: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({ url: `/admin/rewards/${id}/archive`, method: "POST" }),
      invalidatesTags: ["rewards"],
    }),

    /* ------------------------------ redemptions ------------------------------ */
    getRedemptions: builder.query<ApiResponse<ApiRedemption[]>, RedemptionListArgs>({
      query: (args) => `/admin/redemptions${qs(args)}`,
      providesTags: ["redemptions"],
    }),
    getRedemption: builder.query<ApiResponse<ApiRedemption>, string>({
      query: (id) => `/admin/redemptions/${id}`,
      providesTags: ["redemptions"],
    }),
    fulfilRedemption: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({ url: `/admin/redemptions/${id}/fulfil`, method: "POST", body: {} }),
      invalidatesTags: ["redemptions", "rewards", "dashboard"],
    }),
    refundRedemption: builder.mutation<ApiResponse<unknown>, { id: string; reason: string; key: string }>({
      query: ({ id, reason, key }) => ({
        url: `/admin/redemptions/${id}/refund`,
        method: "POST",
        body: { reason },
        headers: { "Idempotency-Key": key },
      }),
      invalidatesTags: ["redemptions", "rewards", "dashboard"],
    }),
    resolveDispute: builder.mutation<
      ApiResponse<unknown>,
      { id: string; outcome: DisputeOutcome; note: string; key: string }
    >({
      query: ({ id, outcome, note, key }) => ({
        url: `/admin/redemptions/${id}/dispute/resolve`,
        method: "POST",
        body: { outcome, note },
        headers: { "Idempotency-Key": key },
      }),
      invalidatesTags: ["redemptions", "rewards", "dashboard"],
    }),
  }),
});

export const {
  useGetRewardsQuery,
  useGetRewardQuery,
  useCreateRewardMutation,
  useUpdateRewardMutation,
  usePublishRewardMutation,
  usePauseRewardMutation,
  useDuplicateRewardMutation,
  useArchiveRewardMutation,
  useGetRedemptionsQuery,
  useGetRedemptionQuery,
  useFulfilRedemptionMutation,
  useRefundRedemptionMutation,
  useResolveDisputeMutation,
} = rewardsApi;
