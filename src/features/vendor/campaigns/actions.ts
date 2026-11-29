"use server";

import { revalidatePath } from "next/cache";
import { api } from "@/lib/api";
import { run, runData, type ActionData, type ActionResult } from "@/features/vendor/action";
import type { Agent, ScanProblem } from "./data/events";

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

const body = (v: CampaignInput) => ({
  title: v.title.trim(),
  multiplier: v.multiplier,
  services: v.services,
  ...(v.budgetEur ? { budgetEurMinor: Math.round(v.budgetEur * 100) } : {}),
  ...(v.startsOn ? { startsAt: `${v.startsOn}T00:00:00.000Z` } : {}),
  ...(v.endsOn ? { endsAt: `${v.endsOn}T23:59:59.000Z` } : {}),
});

/** Create a campaign draft, or update the one in `id`. Returns the campaign id. */
export async function saveCampaign(id: string | null, input: CampaignInput): Promise<ActionData<string>> {
  const result = await runData(async () => {
    const payload = body(input);
    // A draft may be saved before dates are chosen; the backend needs both, so fall back to a one-week window.
    if (!id && (!payload.startsAt || !payload.endsAt)) {
      const start = new Date();
      payload.startsAt ??= start.toISOString();
      payload.endsAt ??= new Date(start.getTime() + 7 * 86400000).toISOString();
    }
    const { data } = id
      ? await api<{ id: string }>(`/campaigns/${id}`, { method: "PATCH", body: payload })
      : await api<{ id: string }>("/campaigns", { method: "POST", body: payload });
    return data.id;
  }, MESSAGES);
  if (result.ok) {
    revalidatePath("/vendor/campaigns");
    if (id) revalidatePath(`/vendor/campaigns/${id}`);
  } else result.error = friendly(result.error);
  return result;
}

const done = (path: string) => (r: ActionResult) => {
  if (r.ok) {
    revalidatePath("/vendor/campaigns");
    revalidatePath(path);
  }
  return r;
};

/** Launch needs an Idempotency-Key created once per user intent (the client holds it). */
export async function launchCampaign(id: string, idempotencyKey: string) {
  return done(`/vendor/campaigns/${id}`)(
    await run(() => api(`/campaigns/${id}/launch`, { method: "POST", idempotencyKey }), MESSAGES),
  );
}

export async function topUpCampaign(id: string, amountEur: number, idempotencyKey: string) {
  return done(`/vendor/campaigns/${id}`)(
    await run(
      () => api(`/campaigns/${id}/top-up`, { method: "POST", body: { amountEurMinor: Math.round(amountEur * 100) }, idempotencyKey }),
      MESSAGES,
    ),
  );
}

export const submitCampaign = async (id: string) =>
  done(`/vendor/campaigns/${id}`)(await run(() => api(`/campaigns/${id}/submit`, { method: "POST" }), MESSAGES));
export const deleteCampaign = async (id: string) => {
  const r = await run(() => api(`/campaigns/${id}`, { method: "DELETE" }), MESSAGES);
  if (r.ok) revalidatePath("/vendor/campaigns");
  return r;
};
export const pauseCampaign = async (id: string) =>
  done(`/vendor/campaigns/${id}`)(await run(() => api(`/campaigns/${id}/pause`, { method: "POST" }), MESSAGES));
export const resumeCampaign = async (id: string) =>
  done(`/vendor/campaigns/${id}`)(await run(() => api(`/campaigns/${id}/resume`, { method: "POST" }), MESSAGES));
export const endCampaign = async (id: string) =>
  done(`/vendor/campaigns/${id}`)(await run(() => api(`/campaigns/${id}/end`, { method: "POST", body: {} }), MESSAGES));

// ---- Event check-in -------------------------------------------------------------------------

type ApiLookup = {
  result: "found" | "already_awarded" | "not_registered" | "wrong_event" | "invalid";
  registration: {
    id: string;
    publicId: string;
    awardedMiles: number | null;
    agent: { name: string; agencyName: string | null; tier: string | null };
  } | null;
  award: { remainingMiles: number | null; budgetExhausted: boolean };
};

export type LookupOutcome =
  | { ok: true; agent: Agent; remainingMiles: number | null }
  | { ok: false; problem: ScanProblem }
  | { ok: false; error: string };

const tierLabel = (t: string | null) => (t ? t[0].toUpperCase() + t.slice(1) : "Silver");

/** Look an agent up by QR token (64 hex) or the 6-character code typed by hand. Read only. */
export async function lookupAgent(eventId: string, code: string): Promise<LookupOutcome> {
  const value = code.trim();
  const payload = /^[0-9a-f]{64}$/i.test(value) ? { qrToken: value.toLowerCase() } : { idCode: value.toUpperCase() };
  const res = await runData(
    async () => (await api<ApiLookup>("/scans/lookup", { method: "POST", body: { event: eventId, ...payload } })).data,
    MESSAGES,
  );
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

type ApiAward = {
  result: "awarded" | "already_awarded" | "budget_exhausted" | "not_registered" | "wrong_event" | "invalid";
  milesCredited: number;
  registration?: { publicId: string };
  award?: { remainingMiles: number | null };
};

/** Award miles. `miles` is omitted for fixed-mode events. Idempotency-Key is created once per award attempt by the client. */
export async function awardMiles(
  eventId: string,
  registrationId: string,
  miles: number | null,
  idempotencyKey: string,
): Promise<ActionData<{ miles: number; publicId: string; remainingMiles: number | null }>> {
  const res = await runData(
    async () =>
      (
        await api<ApiAward>("/scans/award", {
          method: "POST",
          body: { event: eventId, registration: registrationId, ...(miles ? { miles } : {}) },
          idempotencyKey,
        })
      ).data,
    MESSAGES,
  );
  if (!res.ok) return res;
  const d = res.data;
  if (d.result === "budget_exhausted") return { ok: false, error: "The event budget ran out before this award. Nothing was issued." };
  if (d.result !== "awarded" && d.result !== "already_awarded") return { ok: false, error: "This agent could not be awarded miles." };
  revalidatePath("/vendor/campaigns");
  return { ok: true, data: { miles: d.milesCredited, publicId: d.registration?.publicId ?? "", remainingMiles: d.award?.remainingMiles ?? null } };
}
