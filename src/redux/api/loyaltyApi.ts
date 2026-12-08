import type { FetchBaseQueryError } from "@reduxjs/toolkit/query/react";
import { baseApi, qs, type ApiResponse } from "./baseApi";

/* ---------- Response shapes (from main's src/features/admin/loyalty/api.ts) ---------- */

export type LoyaltyAgentRow = {
  id: string;
  name: string;
  agency: { name: string } | null;
  tier: { name: string };
  points: number;
  miles: { available: number; pending: number; lifetimeEarned: number };
  joinedAt: string;
};

export type LoyaltyAgentDetail = {
  id: string;
  name: string;
  agency: { name: string } | null;
  tier: { name: string };
  points: number;
  joinedAt: string;
  wallet: { available: number; pending: number; lifetimeEarned: number; lifetimeRedeemed: number } | null;
};

export type LedgerEntryRecord = { id: string; label: string; amount: number; sourceType: string; createdAt: string };

export type AdjustmentRecord = {
  id: string;
  createdAt: string;
  actor: { name: string } | null;
  agent: { id: string; name: string } | null;
  amount: number;
  reason: string;
};

export type FlaggedWallet = {
  agent: { id: string; name: string; agencyName: string | null };
  flags: ("negative" | "shortfall" | "mismatch")[];
  openShortfallMiles: number;
  available: number;
  updatedAt: string;
};

export type ShortfallRecord = { _id: string; amount: number; user: { _id: string } | string | null };

export type ShortfallResolution = "recovered" | "write_off";

type ListArgs = { page?: number; limit?: number; searchTerm?: string };

const loyaltyApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /** Agents with their wallets. `negative` lists only wallets below zero. */
    getLoyaltyAgents: builder.query<ApiResponse<LoyaltyAgentRow[]>, ListArgs & { negative?: boolean; tier?: string }>({
      query: ({ negative, ...args }) =>
        `/admin/agents${qs({
          ...args,
          sort: negative ? "available" : "-available",
          negative: negative ? "true" : undefined,
        })}`,
      providesTags: ["loyalty"],
    }),
    /** Number of wallets below zero, for the tab badge. */
    getNegativeBalanceCount: builder.query<number, void>({
      query: () => `/admin/agents${qs({ limit: 1, negative: "true" })}`,
      transformResponse: (res: ApiResponse<unknown[]>) => Number(res.meta?.total ?? 0),
      providesTags: ["loyalty"],
    }),
    getLoyaltyAgent: builder.query<ApiResponse<LoyaltyAgentDetail>, string>({
      query: (id) => `/admin/agents/${encodeURIComponent(id)}`,
      providesTags: ["loyalty"],
    }),
    getAgentLedger: builder.query<ApiResponse<LedgerEntryRecord[]>, string>({
      query: (id) => `/admin/agents/${encodeURIComponent(id)}/ledger${qs({ limit: 50 })}`,
      providesTags: ["loyalty"],
    }),
    getAdjustments: builder.query<ApiResponse<AdjustmentRecord[]>, ListArgs>({
      query: (args) => `/admin/adjustments${qs(args)}`,
      providesTags: ["loyalty"],
    }),
    getFlaggedWallets: builder.query<ApiResponse<FlaggedWallet[]>, ListArgs>({
      query: (args) => `/admin/wallets${qs({ ...args, flagged: "true" })}`,
      providesTags: ["loyalty"],
    }),
    /** Open shortfalls, optionally for one agent. */
    getOpenShortfalls: builder.query<ApiResponse<ShortfallRecord[]>, { agent?: string } | void>({
      query: (args) => `/admin/shortfalls${qs({ status: "open", agent: args?.agent, limit: 100 })}`,
      providesTags: ["loyalty"],
    }),

    /** Adds or removes miles by hand. `amount` is signed. */
    adjustBalance: builder.mutation<
      ApiResponse<unknown>,
      { userId: string; amount: number; reason: string; reasonCode: string; idempotencyKey: string }
    >({
      query: ({ userId, idempotencyKey, ...body }) => ({
        url: `/admin/wallets/${encodeURIComponent(userId)}/adjust`,
        method: "POST",
        body,
        headers: { "Idempotency-Key": idempotencyKey },
      }),
      invalidatesTags: ["loyalty", "dashboard"],
    }),
    /** Marks every given open shortfall of one agent recovered or written off, one call each. */
    resolveShortfalls: builder.mutation<null, { ids: string[]; resolution: ShortfallResolution; note?: string }>({
      async queryFn({ ids, resolution, note }, _api, _extra, fetchWithBQ) {
        for (const id of ids) {
          const res = await fetchWithBQ({
            url: `/admin/shortfalls/${encodeURIComponent(id)}/resolve`,
            method: "POST",
            body: { resolution, note: note?.trim() || undefined },
          });
          if (res.error) return { error: res.error as FetchBaseQueryError };
        }
        return { data: null };
      },
      invalidatesTags: ["loyalty", "bookings", "dashboard"],
    }),
  }),
});

export const {
  useGetLoyaltyAgentsQuery,
  useGetNegativeBalanceCountQuery,
  useGetLoyaltyAgentQuery,
  useGetAgentLedgerQuery,
  useGetAdjustmentsQuery,
  useGetFlaggedWalletsQuery,
  useGetOpenShortfallsQuery,
  useAdjustBalanceMutation,
  useResolveShortfallsMutation,
} = loyaltyApi;
