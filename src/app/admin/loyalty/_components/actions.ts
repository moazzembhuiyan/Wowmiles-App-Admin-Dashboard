"use client";

import { parseApiError } from "@/utils/customMessage";
import { useAdjustBalanceMutation, useResolveShortfallsMutation } from "@/redux/api/loyaltyApi";
import { reasonCode } from "./types";

type ActionResult = { ok: true } | { ok: false; error: string };

const COMMON_MESSAGES: Record<string, string> = {
  ADMIN_READ_ONLY: "Your role has read-only access.",
  ADMIN_PERMISSION_DENIED: "Your role cannot do this.",
  HTTP_404: "This item no longer exists.",
  HTTP_409: "This was changed by someone else. Refresh and try again.",
};

const MESSAGES: Record<string, string> = {
  INVALID_AMOUNT: "Enter a whole number of miles, not zero and not above 1,000,000.",
  AGENT_NOT_FOUND: "This agent no longer exists.",
  IDEMPOTENCY_KEY_REUSED: "This adjustment was already submitted. Reload to see it.",
  IDEMPOTENCY_REQUEST_IN_PROGRESS: "This adjustment is still being applied.",
  ADMIN_PERMISSION_DENIED: "Only Administrator and Finance roles can adjust a balance.",
  SHORTFALL_NOT_OPEN: "This shortfall was already resolved. Reload to see it.",
};

async function run(call: () => Promise<unknown>): Promise<ActionResult> {
  try {
    await call();
    return { ok: true };
  } catch (e) {
    const { code, message } = parseApiError(e);
    return { ok: false, error: MESSAGES[code] ?? COMMON_MESSAGES[code] ?? message };
  }
}

/** The old server actions, as RTK Query mutations with the same signatures and results. */
export function useLoyaltyActions() {
  const [adjust] = useAdjustBalanceMutation();
  const [resolve] = useResolveShortfallsMutation();

  /** Adds or removes miles by hand. `amount` is signed. One key per user intent: the dialog creates it once. */
  const adjustBalance = (userId: string, amount: number, reason: string, note: string, idempotencyKey: string) =>
    run(() =>
      adjust({
        userId,
        amount,
        reason: `${reason} · ${note}`.slice(0, 500),
        reasonCode: reasonCode(reason),
        idempotencyKey,
      }).unwrap(),
    );

  /** Marks every given open shortfall of one agent recovered or written off. */
  const resolveShortfalls = (ids: string[], resolution: "recovered" | "write_off", note: string) =>
    run(() => resolve({ ids, resolution, note }).unwrap());

  return { adjustBalance, resolveShortfalls };
}
