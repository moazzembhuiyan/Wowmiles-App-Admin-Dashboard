import { baseApi, qs, type ApiResponse } from "./baseApi";

export type ApiCampaignStatus = "draft" | "submitted" | "approved" | "active" | "paused" | "ended" | "rejected";

export type ApiCampaign = {
  id: string;
  publicId: string;
  title: string;
  description: string;
  multiplier: number;
  categories: string[];
  services?: { id: string; name: string }[];
  startsAt: string;
  endsAt: string;
  status: ApiCampaignStatus;
  origin?: "supplier" | "admin";
  budgetEurMinor: number | null;
  spentEurMinor: number;
  remainingEurMinor: number | null;
  usedPct: number | null;
  bonusMilesIssued: number;
  pausedBy?: string | null;
  supplier?: { id: string; name: string };
  partner?: { id: string; name: string } | null;
  stats?: {
    reservations: { approved: number };
    forecast: { projectedExhaustionAt: string | null };
    comparison: { changePct: number | null };
    topAgencies: unknown[];
  };
};

export const CAMPAIGN_TABS = ["live", "scheduled", "blocked", "ended"] as const;
export type CampaignTab = (typeof CAMPAIGN_TABS)[number];

export type CampaignListArgs = {
  page: number;
  limit: number;
  tab: CampaignTab;
  multiplier?: number;
  searchTerm?: string;
};

type ApiPartnerOption = { name: string; supplier: string | { id?: string; _id?: string } };

export type CreateCampaignBody = {
  supplier: string;
  title: string;
  description: string;
  multiplier: number;
  /** ISO timestamps. */
  startsAt: string;
  endsAt: string;
  budgetEurMinor: number;
  launch: boolean;
};

const campaignsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getCampaigns: builder.query<ApiResponse<ApiCampaign[]>, CampaignListArgs>({
      query: (args) => `/admin/campaigns${qs(args)}`,
      providesTags: ["campaigns"],
    }),
    getCampaign: builder.query<ApiResponse<ApiCampaign>, string>({
      query: (id) => `/admin/campaigns/${id}`,
      providesTags: ["campaigns"],
    }),
    /** Suppliers an admin can run a campaign for (their user ids). */
    getCampaignVendorOptions: builder.query<{ id: string; name: string }[], void>({
      query: () => `/admin/partners${qs({ limit: 100 })}`,
      transformResponse: (res: ApiResponse<ApiPartnerOption[]>) =>
        res.data.map((p) => ({
          id: typeof p.supplier === "string" ? p.supplier : (p.supplier.id ?? p.supplier._id ?? ""),
          name: p.name,
        })),
      providesTags: ["vendors"],
    }),
    createCampaign: builder.mutation<ApiResponse<{ id: string }>, { body: CreateCampaignBody; key: string }>({
      query: ({ body, key }) => ({
        url: "/admin/campaigns",
        method: "POST",
        body,
        headers: { "Idempotency-Key": key },
      }),
      invalidatesTags: ["campaigns", "dashboard"],
    }),
    topUpCampaign: builder.mutation<ApiResponse<unknown>, { id: string; amountEurMinor: number; key: string }>({
      query: ({ id, amountEurMinor, key }) => ({
        url: `/admin/campaigns/${id}/top-up`,
        method: "POST",
        body: { amountEurMinor },
        headers: { "Idempotency-Key": key },
      }),
      invalidatesTags: ["campaigns"],
    }),
    endCampaign: builder.mutation<ApiResponse<unknown>, { id: string; reason: string }>({
      query: ({ id, reason }) => ({ url: `/admin/campaigns/${id}/end`, method: "POST", body: { reason } }),
      invalidatesTags: ["campaigns", "dashboard"],
    }),
    pauseCampaign: builder.mutation<ApiResponse<unknown>, { id: string; reason: string }>({
      query: ({ id, reason }) => ({ url: `/admin/campaigns/${id}/pause`, method: "POST", body: { reason } }),
      invalidatesTags: ["campaigns", "dashboard"],
    }),
    resumeCampaign: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({ url: `/admin/campaigns/${id}/resume`, method: "POST", body: {} }),
      invalidatesTags: ["campaigns", "dashboard"],
    }),
    messageCampaignSupplier: builder.mutation<ApiResponse<unknown>, { id: string; body: string }>({
      query: ({ id, body }) => ({ url: `/admin/campaigns/${id}/message`, method: "POST", body: { body } }),
    }),
  }),
});

export const {
  useGetCampaignsQuery,
  useGetCampaignQuery,
  useGetCampaignVendorOptionsQuery,
  useCreateCampaignMutation,
  useTopUpCampaignMutation,
  useEndCampaignMutation,
  usePauseCampaignMutation,
  useResumeCampaignMutation,
  useMessageCampaignSupplierMutation,
} = campaignsApi;
