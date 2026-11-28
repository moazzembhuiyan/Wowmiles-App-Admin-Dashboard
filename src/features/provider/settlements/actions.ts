"use server";

import { api, newIdempotencyKey } from "@/lib/api";
import { run, runData, type ActionData, type ActionResult } from "@/features/vendor/action";
import { getSettlementLines } from "./api";
import type { SettlementLine } from "./data/settlements";

const TICKET_MESSAGES: Record<string, string> = {
  TOO_MANY_OPEN_TICKETS: "You have too many open support requests. Close one first.",
};

/** Opens a support ticket for Beverly. `key` is created once per question so a retry does not duplicate it. */
export async function askBeverly(subject: string, message: string, key: string): Promise<ActionResult> {
  return run(
    () =>
      api("/tickets", {
        method: "POST",
        body: { subject, category: "other", message },
        idempotencyKey: key || newIdempotencyKey(),
      }),
    TICKET_MESSAGES,
  );
}

export async function loadSettlementLines(month: string): Promise<ActionData<SettlementLine[]>> {
  return runData(() => getSettlementLines(month));
}
