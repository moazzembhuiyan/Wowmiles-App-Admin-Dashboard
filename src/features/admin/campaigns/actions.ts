"use server";

import { api, newIdempotencyKey } from "@/lib/api";
import { runAction } from "@/features/admin/action-kit";

const MESSAGES: Record<string, string> = {
  CAMPAIGN_OVERLAP: "This supplier already has a campaign running in that window.",
  INVALID_CAMPAIGN_STATE: "This campaign cannot change in its current state.",
  SUPPLIER_NOT_FOUND: "That supplier could not be found.",
  CAMPAIGN_NOT_FOUND: "This campaign no longer exists.",
  NO_BUDGET: "This campaign has no budget to top up.",
};

export async function createCampaign(input: {
  supplier: string;
  title: string;
  description: string;
  multiplier: number;
  startsAt: string;
  endsAt: string;
  budgetEurMinor: number;
}) {
  return runAction(
    async () =>
      (
        await api<{ id: string }>("/admin/campaigns", {
          method: "POST",
          body: {
            ...input,
            startsAt: new Date(`${input.startsAt}T00:00:00Z`).toISOString(),
            endsAt: new Date(`${input.endsAt}T23:59:59Z`).toISOString(),
            launch: true,
          },
          idempotencyKey: newIdempotencyKey(),
        })
      ).data,
    ["/campaigns"],
    MESSAGES,
  );
}

export async function topUpCampaign(id: string, amountEurMinor: number, idempotencyKey: string) {
  return runAction(
    () => api(`/admin/campaigns/${id}/top-up`, { method: "POST", body: { amountEurMinor }, idempotencyKey }),
    ["/campaigns", `/campaigns/${id}`],
    MESSAGES,
  );
}

export async function endCampaign(id: string, reason: string) {
  return runAction(
    () => api(`/admin/campaigns/${id}/end`, { method: "POST", body: { reason } }),
    ["/campaigns", `/campaigns/${id}`, `/campaigns/supplier/${id}`],
    { ...MESSAGES, INVALID_CAMPAIGN_STATE: "Only scheduled, live or paused campaigns can be ended. Drafts and campaigns waiting for review cannot." },
  );
}

export async function pauseCampaign(id: string, reason: string) {
  return runAction(
    () => api(`/admin/campaigns/${id}/pause`, { method: "POST", body: { reason } }),
    ["/campaigns", `/campaigns/supplier/${id}`],
    MESSAGES,
  );
}

export async function resumeCampaign(id: string) {
  return runAction(
    () => api(`/admin/campaigns/${id}/resume`, { method: "POST", body: {} }),
    ["/campaigns", `/campaigns/supplier/${id}`],
    MESSAGES,
  );
}

export async function messageSupplier(id: string, body: string) {
  return runAction(() => api(`/admin/campaigns/${id}/message`, { method: "POST", body: { body } }), [], MESSAGES);
}
