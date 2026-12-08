import { baseApi, qs, type ApiResponse } from "../baseApi";

/** One settlement month. Money in minor units. */
export type ProviderSettlementMonth = {
  month: string;
  runId: string;
  status: "open" | "closed";
  count: number;
  grossMinor: number;
  commissionMinor: number;
  dueMinor: number;
  estimated: boolean;
  pendingCount: number;
  disputedCount: number;
};

export type ProviderSettlements = {
  months: ProviderSettlementMonth[];
  totals: { count: number; dueMinor: number };
  next: { estimatedDueMinor: number } | null;
};

export type ProviderSettlementLine = { redemptionId: string; publicId: string; reward: { title: string }; dueMinor: number };

export type ProviderAgreement = {
  version: number;
  commissionPct: number;
  settlementBase: "settle_rate" | "reward_cash_value";
  paymentTermsDays: number;
  startsAt: string;
  renewsAt: string;
  autoRenew: boolean;
  cancellationMatrix: { minHoursBefore: number; refundPct: number }[];
  documentUrl?: string;
};

export type TicketBody = { subject: string; category: string; message: string };

const providerSettlementsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getProviderSettlements: builder.query<ApiResponse<ProviderSettlements>, void>({
      query: () => "/provider/settlements",
      providesTags: ["finance"],
    }),
    /** Booking lines of one month, `month` as YYYY-MM. */
    getProviderSettlementLines: builder.query<ApiResponse<ProviderSettlementLine[]>, string>({
      query: (month) => `/provider/settlements/${month}${qs({ limit: 100 })}`,
      providesTags: ["finance"],
    }),
    /** Fails with AGREEMENT_NOT_FOUND while Beverly has not issued one. */
    getProviderAgreement: builder.query<ApiResponse<ProviderAgreement>, void>({
      query: () => "/provider/agreement",
      providesTags: ["finance"],
    }),
    /** Opens a support ticket for Beverly. */
    createProviderTicket: builder.mutation<ApiResponse<unknown>, { body: TicketBody; idempotencyKey: string }>({
      query: ({ body, idempotencyKey }) => ({
        url: "/tickets",
        method: "POST",
        body,
        headers: { "Idempotency-Key": idempotencyKey },
      }),
      invalidatesTags: ["support"],
    }),
  }),
});

export const {
  useGetProviderSettlementsQuery,
  useGetProviderSettlementLinesQuery,
  useLazyGetProviderSettlementLinesQuery,
  useGetProviderAgreementQuery,
  useCreateProviderTicketMutation,
} = providerSettlementsApi;
