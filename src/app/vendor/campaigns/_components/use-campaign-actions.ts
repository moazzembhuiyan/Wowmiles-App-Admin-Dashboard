"use client";

import {
  useAwardSupplierScanMutation,
  useCreateSupplierCampaignMutation,
  useDeleteSupplierCampaignMutation,
  useEndSupplierCampaignMutation,
  useLaunchSupplierCampaignMutation,
  useLookupSupplierScanMutation,
  usePauseSupplierCampaignMutation,
  useResumeSupplierCampaignMutation,
  useSubmitSupplierCampaignMutation,
  useTopUpSupplierCampaignMutation,
  useUpdateSupplierCampaignMutation,
  type CampaignBody,
} from "@/redux/api/vendor/campaignsApi";
import { run, runData, type ActionData } from "../../_shared/action";
import type { Agent, ScanProblem } from "./events";

/** Port of the OLD campaigns server actions: same names, arguments and results, now backed by RTK mutations. */
const MESSAGES: Record<string, string> = {
  CAMPAIGN_BUDGET_REQUIRED: "Set a budget before launching.",
  CAMPAIGN_ENDED_WINDOW: "The end date has already passed.",
  NO_ACTIVE_CONTRACT: "Your partner contract is not active yet, so campaigns cannot launch.",
  CAMPAIGN_NOT_FOUND: "This campaign no longer exists.",
  INVALID_CAMPAIGN_STATE: "The campaign is not in a state where that is possible. Only drafts and rejected campaigns can be deleted.",
  CAMPAIGN_OVERLAP: "Another campaign of yours already covers these dates and services.",
  PAUSED_BY_ADMIN: "Beverly paused this campaign, so only they can resume it.",
  NO_BUDGET: "This campaign has no budget to top up.",
  SERVICE_NOT_AVAILABLE: "One of the chosen services is not live.",
  NOT_AUTHORISED: "Your account cannot award miles at this event.",
  EVENT_NOT_PUBLISHED: "This event is not open for check-in.",
  CHECK_IN_CLOSED: "Check-in is closed for this event.",
  EVENT_BUDGET_NOT_SET: "This event has no award budget set, so miles cannot be awarded.",
  AWARD_AMOUNT_INVALID: "That amount is outside the award range for this event.",
};

/** Turns raw backend validation text into something a supplier can act on. */
const friendly = (message: string) =>
  message
    .replace(/endsAt must be after startsAt/i, "The end date must be after the start date.")
    .replace(/Too small: expected number to be >=5000/i, "A campaign needs a budget of at least €50.")
    .replace(/multiplier must be greater than 1/i, "Choose a multiplier above 1×.");

export type CampaignInput = {
  title: string;
  multiplier: number;
  /** Service ids; empty means every live service. */
  services: string[];
  budgetEur: number | null;
  startsOn: string;
  endsOn: string;
};

const body = (v: CampaignInput): CampaignBody => ({
  title: v.title.trim(),
  multiplier: v.multiplier,
  services: v.services,
  ...(v.budgetEur ? { budgetEurMinor: Math.round(v.budgetEur * 100) } : {}),
  ...(v.startsOn ? { startsAt: `${v.startsOn}T00:00:00.000Z` } : {}),
  ...(v.endsOn ? { endsAt: `${v.endsOn}T23:59:59.000Z` } : {}),
});

export type LookupOutcome =
  | { ok: true; agent: Agent; remainingMiles: number | null }
  | { ok: false; problem: ScanProblem }
  | { ok: false; error: string };

const tierLabel = (t: string | null) => (t ? t[0].toUpperCase() + t.slice(1) : "Silver");

export function useCampaignActions() {
  const [create] = useCreateSupplierCampaignMutation();
  const [update] = useUpdateSupplierCampaignMutation();
  const [launch] = useLaunchSupplierCampaignMutation();
  const [topUp] = useTopUpSupplierCampaignMutation();
  const [submit] = useSubmitSupplierCampaignMutation();
  const [remove] = useDeleteSupplierCampaignMutation();
  const [pause] = usePauseSupplierCampaignMutation();
  const [resume] = useResumeSupplierCampaignMutation();
  const [end] = useEndSupplierCampaignMutation();
  const [lookup] = useLookupSupplierScanMutation();
  const [award] = useAwardSupplierScanMutation();

  /** Create a campaign draft, or update the one in `id`. Returns the campaign id. */
  async function saveCampaign(id: string | null, input: CampaignInput): Promise<ActionData<string>> {
    const result = await runData(async () => {
      const payload = body(input);
      // A draft may be saved before dates are chosen; the backend needs both, so fall back to a one-week window.
      if (!id && (!payload.startsAt || !payload.endsAt)) {
        const start = new Date();
        payload.startsAt ??= start.toISOString();
        payload.endsAt ??= new Date(start.getTime() + 7 * 86400000).toISOString();
      }
      const { data } = id ? await update({ id, body: payload }).unwrap() : await create(payload).unwrap();
      return data.id;
    }, MESSAGES);
    if (!result.ok) result.error = friendly(result.error);
    return result;
  }

  /** Launch needs an Idempotency-Key created once per user intent (the caller holds it). */
  const launchCampaign = (id: string, idempotencyKey: string) =>
    run(() => launch({ id, idempotencyKey }).unwrap(), MESSAGES);

  const topUpCampaign = (id: string, amountEur: number, idempotencyKey: string) =>
    run(() => topUp({ id, amountEurMinor: Math.round(amountEur * 100), idempotencyKey }).unwrap(), MESSAGES);

  const submitCampaign = (id: string) => run(() => submit(id).unwrap(), MESSAGES);
  const deleteCampaign = (id: string) => run(() => remove(id).unwrap(), MESSAGES);
  const pauseCampaign = (id: string) => run(() => pause(id).unwrap(), MESSAGES);
  const resumeCampaign = (id: string) => run(() => resume(id).unwrap(), MESSAGES);
  const endCampaign = (id: string) => run(() => end(id).unwrap(), MESSAGES);

  /** Look an agent up by QR token (64 hex) or the 6-character code typed by hand. Read only. */
  async function lookupAgent(eventId: string, code: string): Promise<LookupOutcome> {
    const value = code.trim();
    const payload = /^[0-9a-f]{64}$/i.test(value) ? { qrToken: value.toLowerCase() } : { idCode: value.toUpperCase() };
    const res = await runData(async () => (await lookup({ event: eventId, ...payload }).unwrap()).data, MESSAGES);
    if (!res.ok) return { ok: false, error: res.error };
    const d = res.data;
    if (d.award.budgetExhausted) {
      return { ok: false, problem: { state: "Budget exhausted", message: "The event budget is spent. Scanning stops until Beverly tops it up." } };
    }
    if (d.result === "already_awarded") {
      return {
        ok: false,
        problem: {
          state: "Already awarded",
          message: `${d.registration?.agent.name ?? "This agent"} was already awarded ${d.registration?.awardedMiles ?? 0} miles. Nothing more was issued.`,
        },
      };
    }
    if (d.result === "not_registered" || d.result === "wrong_event") {
      return { ok: false, problem: { state: "Not authorised", message: "This agent is not registered for this event." } };
    }
    if (d.result !== "found" || !d.registration) {
      return { ok: false, problem: { state: "Code not recognised", message: "It may be for another event, expired or not a WowMiles code." } };
    }
    return {
      ok: true,
      remainingMiles: d.award.remainingMiles,
      agent: {
        registrationId: d.registration.id,
        publicId: d.registration.publicId,
        name: d.registration.agent.name,
        agency: d.registration.agent.agencyName ?? "Independent",
        tier: tierLabel(d.registration.agent.tier),
      },
    };
  }

  /** Award miles. `miles` is omitted for fixed-mode events. Idempotency-Key is created once per award attempt by the caller. */
  async function awardMiles(
    eventId: string,
    registrationId: string,
    miles: number | null,
    idempotencyKey: string,
  ): Promise<ActionData<{ miles: number; publicId: string; remainingMiles: number | null }>> {
    const res = await runData(
      async () =>
        (await award({ event: eventId, registration: registrationId, ...(miles ? { miles } : {}), idempotencyKey }).unwrap()).data,
      MESSAGES,
    );
    if (!res.ok) return res;
    const d = res.data;
    if (d.result === "budget_exhausted") return { ok: false, error: "The event budget ran out before this award. Nothing was issued." };
    if (d.result !== "awarded" && d.result !== "already_awarded") return { ok: false, error: "This agent could not be awarded miles." };
    return { ok: true, data: { miles: d.milesCredited, publicId: d.registration?.publicId ?? "", remainingMiles: d.award?.remainingMiles ?? null } };
  }

  return {
    saveCampaign,
    launchCampaign,
    topUpCampaign,
    submitCampaign,
    deleteCampaign,
    pauseCampaign,
    resumeCampaign,
    endCampaign,
    lookupAgent,
    awardMiles,
  };
}
