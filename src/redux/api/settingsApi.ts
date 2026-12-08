import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import { baseApi, type ApiResponse } from "./baseApi";

export type Tier = { key: string; name: string; minPoints: number; maxPoints: number | null; rankOrder: number };

export type BookingRules = {
  pendingDays: number;
  supplierResponseDays: number;
  reminderEveryDays: number;
  maxReminders: number;
  appealDecisionDays?: number;
  minValueEurMinor: number;
  registrationWindowDays: number;
  duplicateWindowDays: number;
  defaultEarnPer1000Eur: number;
};

/** One stored version of the programme rules, as the backend returns it. */
export type ProgramConfigDoc = {
  _id: string;
  version: number;
  milesPerEur: number;
  statusPointsPerMile: number;
  tiers: Tier[];
  booking: Partial<BookingRules> &
    Omit<BookingRules, "minValueEurMinor" | "registrationWindowDays" | "duplicateWindowDays" | "defaultEarnPer1000Eur">;
  redemption: Record<string, unknown>;
};

export type ProgramConfig = Omit<ProgramConfigDoc, "_id" | "booking"> & { id: string; booking: BookingRules };

/** Rule values the backend applies when a stored version predates the field. */
const BOOKING_DEFAULTS = { minValueEurMinor: 5000, registrationWindowDays: 30, duplicateWindowDays: 90, defaultEarnPer1000Eur: 50 };

export function toProgramConfig(doc: ProgramConfigDoc): ProgramConfig {
  return {
    id: doc._id,
    version: doc.version,
    milesPerEur: doc.milesPerEur,
    statusPointsPerMile: doc.statusPointsPerMile,
    tiers: [...doc.tiers].sort((a, b) => a.rankOrder - b.rankOrder),
    booking: { ...BOOKING_DEFAULTS, ...doc.booking },
    redemption: doc.redemption,
  };
}

/** A change to the active rules: new tier starting points by tier key, and/or booking rule values. */
export type ProgramChange = {
  thresholds?: Record<string, number>;
  booking?: Partial<Pick<BookingRules, "minValueEurMinor" | "registrationWindowDays" | "duplicateWindowDays">>;
};

const settingsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /** `GET /admin/program-config?status=active`, the version every booking and tier calculation uses. */
    getActiveProgramConfig: builder.query<ApiResponse<ProgramConfigDoc[]>, void>({
      query: () => "/admin/program-config?status=active",
      providesTags: ["settings"],
    }),

    /**
     * Programme rules are versioned. A change reads the full active version (omitted fields would fall back to
     * defaults), creates a draft with the edit applied, then activates it. It affects new activity only.
     */
    publishProgramChange: builder.mutation<ApiResponse<unknown>, ProgramChange>({
      async queryFn(change, _api, _extra, baseQuery) {
        const fail = (error: FetchBaseQueryError) => ({ error });

        const activeRes = await baseQuery("/admin/program-config?status=active");
        if (activeRes.error) return fail(activeRes.error);
        const doc = (activeRes.data as ApiResponse<ProgramConfigDoc[]>).data[0];
        if (!doc)
          return fail({ status: 404, data: { message: "No active programme configuration." } } as FetchBaseQueryError);
        const active = toProgramConfig(doc);

        let tiers = active.tiers;
        if (change.thresholds) {
          const t = change.thresholds;
          const starts = tiers.map((tier, i) => (i === 0 ? 0 : (t[tier.key] ?? tier.minPoints)));
          tiers = tiers.map((tier, i) => ({
            ...tier,
            minPoints: starts[i],
            maxPoints: i === tiers.length - 1 ? null : starts[i + 1] - 1,
          }));
        }

        const draftRes = await baseQuery({
          url: "/admin/program-config",
          method: "POST",
          body: {
            milesPerEur: active.milesPerEur,
            statusPointsPerMile: active.statusPointsPerMile,
            tiers,
            booking: { ...active.booking, ...change.booking },
            redemption: active.redemption,
            note: "Updated from Settings",
          },
        });
        if (draftRes.error) return fail(draftRes.error);
        const draftId = (draftRes.data as ApiResponse<{ _id: string }>).data._id;

        const activateRes = await baseQuery({ url: `/admin/program-config/${draftId}/activate`, method: "POST" });
        if (activateRes.error) return fail(activateRes.error);
        return { data: activateRes.data as ApiResponse<unknown> };
      },
      invalidatesTags: ["settings"],
    }),
  }),
});

export const { useGetActiveProgramConfigQuery, usePublishProgramChangeMutation } = settingsApi;
