"use client";

import {
  useCreateProviderRewardMutation,
  useDeleteProviderRewardMutation,
  usePauseProviderRewardMutation,
  useResumeProviderRewardMutation,
  useSaveProviderAvailabilityMutation,
  useSubmitProviderRewardMutation,
  useUpdateProviderRewardMutation,
} from "@/redux/api/provider/listingsApi";
import { run, runData, type ActionData } from "@/app/provider/_components/action";
import type { Availability } from "./data/availability";
import { parseDuration, type ListingDraft } from "./data/listings";
import { toAvailabilityBody, toRewardBody } from "./mappers";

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

/** Listing writes, with the same signatures and messages as the old server actions. */
export function useListingActions() {
  const [create] = useCreateProviderRewardMutation();
  const [update] = useUpdateProviderRewardMutation();
  const [submit] = useSubmitProviderRewardMutation();
  const [remove] = useDeleteProviderRewardMutation();
  const [pause] = usePauseProviderRewardMutation();
  const [resume] = useResumeProviderRewardMutation();
  const [availability] = useSaveProviderAvailabilityMutation();

  return {
    createListing: (
      draft: ListingDraft & { fulfilment: "provider_confirm" | "instant_voucher" },
    ): Promise<ActionData<{ id: string }>> => {
      const minutes = draft.duration.trim() ? parseDuration(draft.duration) : null;
      const { fulfilment, ...rest } = draft;
      return runData(async () => (await create({ ...toRewardBody(rest, minutes), fulfilment }).unwrap()).data, MESSAGES);
    },
    saveListing: (id: string, draft: ListingDraft) =>
      run(() => update({ id, body: toRewardBody(draft, parseDuration(draft.duration)) }).unwrap(), MESSAGES),
    submitListing: (id: string) => run(() => submit(id).unwrap(), MESSAGES),
    deleteListing: (id: string) => run(() => remove(id).unwrap(), MESSAGES),
    pauseListing: (id: string) => run(() => pause(id).unwrap(), MESSAGES),
    resumeListing: (id: string) => run(() => resume(id).unwrap(), MESSAGES),
    saveAvailability: (value: Availability) => run(() => availability(toAvailabilityBody(value)).unwrap(), MESSAGES),
  };
}
