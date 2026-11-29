"use server";

import { revalidatePath } from "next/cache";
import { api } from "@/lib/api";
import { run, runData, type ActionData } from "@/features/vendor/action";
import { toAvailabilityBody, toRewardBody } from "./api";
import { parseDuration, type ListingDraft } from "./data/listings";
import type { Availability } from "./data/availability";

const MESSAGES: Record<string, string> = {
  REWARD_FIELD_ADMIN_ONLY: "Prices are set by Beverly. You can only suggest a miles price.",
  REWARD_PRICE_MISSING: "Beverly has not set the miles price yet, so this listing cannot go live.",
  REWARD_NOT_FOUND: "This listing no longer exists.",
  REWARD_NOT_PUBLISHED: "Only live listings can be paused.",
  REWARD_NOT_DELETABLE: "Only drafts and listings sent back to you can be deleted. Pause a live listing instead.",
  REWARD_HAS_REDEMPTIONS: "This listing already has redemptions, so it cannot be deleted.",
  REWARD_NOT_PAUSED: "This listing is not paused.",
  REWARD_PAUSED_BY_ADMIN: "Beverly paused this listing, so you cannot resume it. Contact them to reopen it.",
  REQUIRED_INFO_NOT_ALLOWED: "Only listings you confirm yourself can ask the agent for booking details.",
  DATE_ALREADY_BLOCKED: "That date is already blocked.",
  BLOCKED_DATE_LIMIT: "You can block up to 366 dates.",
};

const done = async (call: () => Promise<unknown>) => {
  const result = await run(call, MESSAGES);
  revalidatePath("/provider/listings");
  return result;
};

export async function createListing(draft: ListingDraft & { fulfilment: "provider_confirm" | "instant_voucher" }): Promise<ActionData<{ id: string }>> {
  const minutes = draft.duration.trim() ? parseDuration(draft.duration) : null;
  const { fulfilment, ...rest } = draft;
  const result = await runData(
    async () =>
      (await api<{ id: string }>("/provider/rewards", { method: "POST", body: { ...toRewardBody(rest, minutes), fulfilment } })).data,
    MESSAGES,
  );
  revalidatePath("/provider/listings");
  return result;
}

export async function saveListing(id: string, draft: ListingDraft) {
  const minutes = parseDuration(draft.duration);
  return done(() => api(`/provider/rewards/${id}`, { method: "PATCH", body: toRewardBody(draft, minutes) }));
}

export async function submitListing(id: string) {
  return done(() => api(`/provider/rewards/${id}/submit`, { method: "POST" }));
}

export async function deleteListing(id: string) {
  return done(() => api(`/provider/rewards/${id}`, { method: "DELETE" }));
}

export async function pauseListing(id: string) {
  return done(() => api(`/provider/rewards/${id}/pause`, { method: "POST" }));
}

export async function resumeListing(id: string) {
  return done(() => api(`/provider/rewards/${id}/resume`, { method: "POST" }));
}

export async function saveAvailability(value: Availability) {
  return run(() => api("/provider/availability", { method: "PUT", body: toAvailabilityBody(value) }), MESSAGES).then((r) => {
    revalidatePath("/provider/listings");
    return r;
  });
}
