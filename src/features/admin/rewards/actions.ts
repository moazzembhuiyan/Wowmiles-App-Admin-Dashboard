"use server";

import { api, newIdempotencyKey } from "@/lib/api";
import { runAction } from "@/features/admin/action-kit";
import type { DisputeOutcome } from "@/features/admin/rewards/types";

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

const CATEGORY_KEY: Record<string, string> = { Travel: "travel", Experience: "experiences", Merchandise: "merch" };
const FULFILMENT_KEY: Record<string, string> = {
  "Instant voucher": "instant_voucher",
  "Provider confirms": "provider_confirm",
  Shipped: "shipped",
};
const TIER: Record<string, string | null> = {
  "All agents": null,
  "Silver and above": "silver",
  "Gold and above": "gold",
  "Platinum only": "platinum",
};

/** Admin sets the price; providers never do. Creates the reward and publishes it. */
export async function createReward(input: {
  name: string;
  category: string;
  fulfilment: string;
  miles: number;
  costEur: number;
  allowMilesCash: boolean;
  stock: number;
  visibleTo: string;
}) {
  return runAction(
    async () => {
      const { data } = await api<{ id: string }>("/admin/rewards", {
        method: "POST",
        body: {
          title: input.name,
          category: CATEGORY_KEY[input.category] ?? "travel",
          fulfilment: FULFILMENT_KEY[input.fulfilment] ?? "instant_voucher",
          milesPrice: input.miles,
          cashValueMinor: input.miles * 10,
          costMinor: Math.round(input.costEur * 100),
          allowMilesCash: input.allowMilesCash,
          stock: input.stock,
          minTier: TIER[input.visibleTo] ?? null,
        },
      });
      await api(`/admin/rewards/${data.id}/publish`, { method: "POST" });
      return data;
    },
    ["/rewards"],
    MESSAGES,
  );
}

export async function updateReward(
  id: string,
  input: {
    name: string;
    category: string;
    fulfilment: string;
    miles: number;
    costEur: number;
    allowMilesCash: boolean;
    stock: number | null;
    visibleTo: string;
  },
) {
  return runAction(
    () =>
      api(`/admin/rewards/${id}`, {
        method: "PATCH",
        body: {
          title: input.name,
          category: CATEGORY_KEY[input.category] ?? "travel",
          fulfilment: FULFILMENT_KEY[input.fulfilment] ?? "instant_voucher",
          milesPrice: input.miles,
          cashValueMinor: input.miles * 10,
          costMinor: Math.round(input.costEur * 100),
          allowMilesCash: input.allowMilesCash,
          stock: input.stock,
          minTier: TIER[input.visibleTo] ?? null,
        },
      }),
    ["/rewards"],
    { ...MESSAGES, REWARD_FULFILMENT_LOCKED: "The fulfilment type cannot change once redemptions exist." },
  );
}

export async function duplicateReward(id: string) {
  return runAction(() => api(`/admin/rewards/${id}/duplicate`, { method: "POST" }), ["/rewards"], MESSAGES);
}

export async function setRewardHidden(id: string, hidden: boolean) {
  return runAction(
    () => api(`/admin/rewards/${id}/${hidden ? "pause" : "publish"}`, { method: "POST" }),
    ["/rewards"],
    MESSAGES,
  );
}

export async function archiveReward(id: string) {
  return runAction(() => api(`/admin/rewards/${id}/archive`, { method: "POST" }), ["/rewards"], MESSAGES);
}

export async function fulfilRedemption(id: string) {
  return runAction(
    () => api(`/admin/redemptions/${id}/fulfil`, { method: "POST", body: {} }),
    ["/rewards/redemptions", `/rewards/redemptions/${id}`],
    MESSAGES,
  );
}

export async function resolveDispute(id: string, outcome: DisputeOutcome, note: string, idempotencyKey: string) {
  return runAction(
    () =>
      api(`/admin/redemptions/${id}/dispute/resolve`, {
        method: "POST",
        body: { outcome, note },
        idempotencyKey: idempotencyKey || newIdempotencyKey(),
      }),
    ["/rewards/redemptions", `/rewards/redemptions/${id}`],
    MESSAGES,
  );
}

export async function refundRedemption(id: string, reason: string, idempotencyKey: string) {
  return runAction(
    () =>
      api(`/admin/redemptions/${id}/refund`, {
        method: "POST",
        body: { reason },
        idempotencyKey: idempotencyKey || newIdempotencyKey(),
      }),
    ["/rewards/redemptions", `/rewards/redemptions/${id}`],
    MESSAGES,
  );
}
