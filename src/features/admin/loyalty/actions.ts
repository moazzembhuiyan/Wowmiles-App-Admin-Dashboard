"use server";

import { runAction } from "@/features/admin/action-kit";
import { api } from "@/lib/api";
import { reasonCode } from "./types";

const MESSAGES: Record<string, string> = {
  INVALID_AMOUNT: "Enter a whole number of miles, not zero and not above 1,000,000.",
  AGENT_NOT_FOUND: "This agent no longer exists.",
  IDEMPOTENCY_KEY_REUSED: "This adjustment was already submitted. Reload to see it.",
  IDEMPOTENCY_REQUEST_IN_PROGRESS: "This adjustment is still being applied.",
  ADMIN_PERMISSION_DENIED: "Only Administrator and Finance roles can adjust a balance.",
  SHORTFALL_NOT_OPEN: "This shortfall was already resolved. Reload to see it.",
};

/** Adds or removes miles by hand. `amount` is signed. One key per user intent: the dialog creates it once. */
export async function adjustBalance(userId: string, amount: number, reason: string, note: string, idempotencyKey: string) {
  return runAction(
    () =>
      api(`/admin/wallets/${userId}/adjust`, {
        method: "POST",
        body: { amount, reason: `${reason} · ${note}`.slice(0, 500), reasonCode: reasonCode(reason) },
        idempotencyKey,
      }),
    ["/loyalty", "/loyalty/negative", "/loyalty/adjustments", "/loyalty/flagged"],
    MESSAGES,
  );
}

/** Marks every given open shortfall of one agent recovered or written off. */
export async function resolveShortfalls(ids: string[], resolution: "recovered" | "write_off", note: string) {
  return runAction(
    async () => {
      for (const id of ids) {
        await api(`/admin/shortfalls/${id}/resolve`, { method: "POST", body: { resolution, note: note.trim() || undefined } });
      }
    },
    ["/loyalty", "/loyalty/negative", "/loyalty/adjustments", "/loyalty/flagged"],
    MESSAGES,
  );
}
