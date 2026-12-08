import { baseApi, qs, type ApiResponse } from "../baseApi";

export type ApiCampaignStats = {
  reservations: { submitted: number; approved: number; awaiting: number; rejected: number };
  bonusMilesIssued: number;
  costPerReservationEurMinor: number | null;
  comparison: { baselineReservations: number; campaignReservations: number };
  topAgencies: { agencyName: string; reservations: number; bonusMilesIssued: number }[];
  forecast: { projectedExhaustionAt: string | null };
};

export type ApiCampaign = {
  id: string;
  title: string;
  multiplier: number;
  services?: { id: string; name: string; code: string }[];
  startsAt: string;
  endsAt: string;
  status: "draft" | "submitted" | "approved" | "active" | "paused" | "ended" | "rejected";
  budgetEurMinor: number | null;
  spentEurMinor: number;
  endedReason: string | null;
  pausedBy: "supplier" | "admin" | null;
  reviewNote?: string;
  launchedAt?: string | null;
  stats?: ApiCampaignStats;
};

export type CampaignBody = {
  title: string;
  multiplier: number;
  /** Service ids; empty means every live service. */
  services: string[];
  budgetEurMinor?: number;
  startsAt?: string;
  endsAt?: string;
};

export type ApiEvent = {
  id: string;
  title: string;
  venue: string;
  startsAt: string;
  endsAt: string;
  status: string;
  award: {
    mode: "fixed" | "range";
    fixedMiles: number | null;
    minMiles: number | null;
    maxMiles: number | null;
    stepMiles: number | null;
  };
  budgetEurMinor?: number | null;
  remainingMiles?: number | null;
  awardedMiles?: number;
  awardedCount?: number;
};

export type ApiScanLookup = {
  result: "found" | "already_awarded" | "not_registered" | "wrong_event" | "invalid";
  registration: {
    id: string;
    publicId: string;
    awardedMiles: number | null;
    agent: { name: string; agencyName: string | null; tier: string | null };
  } | null;
  award: { remainingMiles: number | null; budgetExhausted: boolean };
};

export type ApiScanAward = {
  result: "awarded" | "already_awarded" | "budget_exhausted" | "not_registered" | "wrong_event" | "invalid";
  milesCredited: number;
  registration?: { publicId: string };
  award?: { remainingMiles: number | null };
};

type Keyed = { id: string; idempotencyKey: string };
const keyed = (idempotencyKey: string) => ({ "Idempotency-Key": idempotencyKey });

const vendorCampaignsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getSupplierCampaigns: builder.query<ApiResponse<ApiCampaign[]>, void>({
      query: () => `/campaigns/mine${qs({ limit: 100 })}`,
      providesTags: ["campaigns"],
    }),
    getSupplierCampaign: builder.query<ApiResponse<ApiCampaign>, string>({
      query: (id) => `/campaigns/${id}`,
      providesTags: ["campaigns"],
    }),
    /** Live services a campaign can be limited to. */
    getSupplierLiveServices: builder.query<ApiResponse<{ id: string; name: string }[]>, void>({
      query: () => `/supplier/services${qs({ tab: "live", limit: 100 })}`,
    }),
    createSupplierCampaign: builder.mutation<ApiResponse<{ id: string }>, CampaignBody>({
      query: (body) => ({ url: "/campaigns", method: "POST", body }),
      invalidatesTags: ["campaigns", "dashboard"],
    }),
    updateSupplierCampaign: builder.mutation<ApiResponse<{ id: string }>, { id: string; body: CampaignBody }>({
      query: ({ id, body }) => ({ url: `/campaigns/${id}`, method: "PATCH", body }),
      invalidatesTags: ["campaigns", "dashboard"],
    }),
    launchSupplierCampaign: builder.mutation<ApiResponse<unknown>, Keyed>({
      query: ({ id, idempotencyKey }) => ({ url: `/campaigns/${id}/launch`, method: "POST", headers: keyed(idempotencyKey) }),
      invalidatesTags: ["campaigns", "dashboard"],
    }),
    topUpSupplierCampaign: builder.mutation<ApiResponse<unknown>, Keyed & { amountEurMinor: number }>({
      query: ({ id, amountEurMinor, idempotencyKey }) => ({
        url: `/campaigns/${id}/top-up`,
        method: "POST",
        body: { amountEurMinor },
        headers: keyed(idempotencyKey),
      }),
      invalidatesTags: ["campaigns", "dashboard"],
    }),
    submitSupplierCampaign: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({ url: `/campaigns/${id}/submit`, method: "POST" }),
      invalidatesTags: ["campaigns"],
    }),
    deleteSupplierCampaign: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({ url: `/campaigns/${id}`, method: "DELETE" }),
      invalidatesTags: ["campaigns", "dashboard"],
    }),
    pauseSupplierCampaign: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({ url: `/campaigns/${id}/pause`, method: "POST" }),
      invalidatesTags: ["campaigns", "dashboard"],
    }),
    resumeSupplierCampaign: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({ url: `/campaigns/${id}/resume`, method: "POST" }),
      invalidatesTags: ["campaigns", "dashboard"],
    }),
    endSupplierCampaign: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({ url: `/campaigns/${id}/end`, method: "POST", body: {} }),
      invalidatesTags: ["campaigns", "dashboard"],
    }),

    // ---- Event check-in ----
    /** Published events the supplier organises, newest first. */
    getSupplierCheckInEvents: builder.query<ApiResponse<ApiEvent[]>, void>({
      query: () => `/events/mine${qs({ status: "published", limit: 20 })}`,
      providesTags: ["events"],
    }),
    getSupplierCheckInEvent: builder.query<ApiResponse<ApiEvent>, string>({
      query: (id) => `/events/${id}`,
      providesTags: ["events"],
    }),
    /** Read only: look an agent up by QR token or the 6-character code. */
    lookupSupplierScan: builder.mutation<
      ApiResponse<ApiScanLookup>,
      { event: string; qrToken?: string; idCode?: string }
    >({
      query: (body) => ({ url: "/scans/lookup", method: "POST", body }),
    }),
    awardSupplierScan: builder.mutation<
      ApiResponse<ApiScanAward>,
      { event: string; registration: string; miles?: number; idempotencyKey: string }
    >({
      query: ({ idempotencyKey, ...body }) => ({
        url: "/scans/award",
        method: "POST",
        body,
        headers: keyed(idempotencyKey),
      }),
      invalidatesTags: ["campaigns"],
    }),
  }),
});

export const {
  useGetSupplierCampaignsQuery,
  useGetSupplierCampaignQuery,
  useGetSupplierLiveServicesQuery,
  useCreateSupplierCampaignMutation,
  useUpdateSupplierCampaignMutation,
  useLaunchSupplierCampaignMutation,
  useTopUpSupplierCampaignMutation,
  useSubmitSupplierCampaignMutation,
  useDeleteSupplierCampaignMutation,
  usePauseSupplierCampaignMutation,
  useResumeSupplierCampaignMutation,
  useEndSupplierCampaignMutation,
  useGetSupplierCheckInEventsQuery,
  useGetSupplierCheckInEventQuery,
  useLookupSupplierScanMutation,
  useAwardSupplierScanMutation,
} = vendorCampaignsApi;
