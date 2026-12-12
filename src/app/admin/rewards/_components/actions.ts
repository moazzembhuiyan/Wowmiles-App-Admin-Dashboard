"use client";

import { newIdempotencyKey } from "@/redux/api/baseApi";
import {
  useArchiveRewardMutation,
  useCreateRewardMutation,
  useDuplicateRewardMutation,
  useFulfilRedemptionMutation,
  usePauseRewardMutation,
  usePublishRewardMutation,
  useRefundRedemptionMutation,
  useResolveDisputeMutation,
  useUpdateRewardMutation,
} from "@/redux/api/rewardsApi";
import { parseApiError } from "@/utils/customMessage";
import type { DisputeOutcome } from "./types";
import { CATEGORY_KEY, FULFILMENT_KEY, TIER } from "./mappers";

export type ActionResult<T = unknown> = { ok: true; data: T } | { ok: false; error: string };

const COMMON_MESSAGES: Record<string, string> = {
  ADMIN_READ_ONLY: "Your role has read-only access.",
  ADMIN_PERMISSION_DENIED: "Your role cannot do this.",
  HTTP_404: "This item no longer exists.",
  HTTP_409: "This was changed by someone else. Refresh and try again.",
};

const MESSAGES: Record<string, string> = {
  REWARD_PRICE_MISSING: "Set a mile price before publishing.",
  REWARD_NOT_FOUND: "This reward no longer exists.",
  REWARD_ARCHIVED: "Archived rewards cannot be changed.",
  REDEMPTION_NOT_REFUNDABLE: "This redemption can no longer be refunded.",
  REDEMPTION_NOT_FULFILLABLE: "Only a confirmed redemption can be marked as delivered.",
  DISPUTE_OPEN: "Resolve the open dispute first.",
  REDEMPTION_NOT_FOUND: "This redemption no longer exists.",
  DISPUTE_NOT_OPEN: "There is no open dispute on this redemption. It may already have been resolved.",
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

type RewardInput = {
  name: string;
  category: string;
  fulfilment: string;
  miles: number;
  costEur: number;
  allowMilesCash: boolean;
  stock: number | null;
  visibleTo: string;
};

const rewardBody = (input: RewardInput) => ({
  title: input.name,
  category: CATEGORY_KEY[input.category] ?? "travel",
  fulfilment: FULFILMENT_KEY[input.fulfilment] ?? "instant_voucher",
  milesPrice: input.miles,
  cashValueMinor: input.miles * 10,
  costMinor: Math.round(input.costEur * 100),
  allowMilesCash: input.allowMilesCash,
  stock: input.stock,
  minTier: TIER[input.visibleTo] ?? null,
});

/** Reward and redemption writes, with the same signatures and results as the old server actions. */
export function useRewardActions() {
  const [create] = useCreateRewardMutation();
  const [update] = useUpdateRewardMutation();
  const [publish] = usePublishRewardMutation();
  const [pause] = usePauseRewardMutation();
  const [duplicate] = useDuplicateRewardMutation();
  const [archive] = useArchiveRewardMutation();
  const [fulfil] = useFulfilRedemptionMutation();
  const [refund] = useRefundRedemptionMutation();
  const [resolve] = useResolveDisputeMutation();

  return {
    /** Admin sets the price; providers never do. Creates the reward and publishes it. */
    createReward: (input: RewardInput & { stock: number }) =>
      run(async () => {
        const { data } = await create(rewardBody(input)).unwrap();
        // The create response is the stored document, keyed `_id` (the list endpoint maps it to `id`).
        const id = data.id ?? data._id;
        if (!id) throw new Error("The reward was saved as a draft but its id was missing, so it was not published.");
        await publish(id).unwrap();
        return { ...data, id };
      }),
    updateReward: (id: string, input: RewardInput) =>
      run(() => update({ id, body: rewardBody(input) }).unwrap(), {
        ...MESSAGES,
        REWARD_FULFILMENT_LOCKED: "The fulfilment type cannot change once redemptions exist.",
      }),
    duplicateReward: (id: string) => run(() => duplicate(id).unwrap()),
    setRewardHidden: (id: string, hidden: boolean) => run(() => (hidden ? pause(id) : publish(id)).unwrap()),
    archiveReward: (id: string) => run(() => archive(id).unwrap()),
    fulfilRedemption: (id: string) => run(() => fulfil(id).unwrap()),
    resolveDispute: (id: string, outcome: DisputeOutcome, note: string, idempotencyKey: string) =>
      run(() => resolve({ id, outcome, note, key: idempotencyKey || newIdempotencyKey() }).unwrap()),
    refundRedemption: (id: string, reason: string, idempotencyKey: string) =>
      run(() => refund({ id, reason, key: idempotencyKey || newIdempotencyKey() }).unwrap()),
  };
}
