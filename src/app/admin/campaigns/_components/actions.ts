"use client";

import { newIdempotencyKey } from "@/redux/api/baseApi";
import {
  useCreateCampaignMutation,
  useEndCampaignMutation,
  useMessageCampaignSupplierMutation,
  usePauseCampaignMutation,
  useResumeCampaignMutation,
  useTopUpCampaignMutation,
} from "@/redux/api/campaignsApi";
import { parseApiError } from "@/utils/customMessage";

export type ActionResult<T = unknown> = { ok: true; data: T } | { ok: false; error: string };

const COMMON_MESSAGES: Record<string, string> = {
  ADMIN_READ_ONLY: "Your role has read-only access.",
  ADMIN_PERMISSION_DENIED: "Your role cannot do this.",
  HTTP_404: "This item no longer exists.",
  HTTP_409: "This was changed by someone else. Refresh and try again.",
};

const MESSAGES: Record<string, string> = {
  CAMPAIGN_OVERLAP: "This supplier already has a campaign running in that window.",
  INVALID_CAMPAIGN_STATE: "This campaign cannot change in its current state.",
  SUPPLIER_NOT_FOUND: "That supplier could not be found.",
  CAMPAIGN_NOT_FOUND: "This campaign no longer exists.",
  NO_BUDGET: "This campaign has no budget to top up.",
};

/** Runs a write and returns `{ ok, error }` with a readable message, like the old server actions. */
async function run<T>(call: () => Promise<T>, messages: Record<string, string> = MESSAGES): Promise<ActionResult<T>> {
  try {
    return { ok: true, data: await call() };
  } catch (e) {
    const { code, message } = parseApiError(e);
    return { ok: false, error: messages[code] ?? COMMON_MESSAGES[code] ?? message };
  }
}

/** Campaign writes, with the same signatures and results as the old server actions. */
export function useCampaignActions() {
  const [create] = useCreateCampaignMutation();
  const [topUp] = useTopUpCampaignMutation();
  const [end] = useEndCampaignMutation();
  const [pause] = usePauseCampaignMutation();
  const [resume] = useResumeCampaignMutation();
  const [message] = useMessageCampaignSupplierMutation();

  return {
    createCampaign: (input: {
      supplier: string;
      title: string;
      description: string;
      multiplier: number;
      startsAt: string;
      endsAt: string;
      budgetEurMinor: number;
    }) =>
      run(
        async () =>
          (
            await create({
              body: {
                ...input,
                startsAt: new Date(`${input.startsAt}T00:00:00Z`).toISOString(),
                endsAt: new Date(`${input.endsAt}T23:59:59Z`).toISOString(),
                launch: true,
              },
              key: newIdempotencyKey(),
            }).unwrap()
          ).data,
      ),
    topUpCampaign: (id: string, amountEurMinor: number, idempotencyKey: string) =>
      run(() => topUp({ id, amountEurMinor, key: idempotencyKey }).unwrap()),
    endCampaign: (id: string, reason: string) =>
      run(() => end({ id, reason }).unwrap(), {
        ...MESSAGES,
        INVALID_CAMPAIGN_STATE:
          "Only scheduled, live or paused campaigns can be ended. Drafts and campaigns waiting for review cannot.",
      }),
    pauseCampaign: (id: string, reason: string) => run(() => pause({ id, reason }).unwrap()),
    resumeCampaign: (id: string) => run(() => resume(id).unwrap()),
    messageSupplier: (id: string, body: string) => run(() => message({ id, body }).unwrap()),
  };
}
