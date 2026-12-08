"use client";

import { newIdempotencyKey } from "@/redux/api/baseApi";
import {
  useCreateProviderTicketMutation,
  useLazyGetProviderSettlementLinesQuery,
} from "@/redux/api/provider/settlementsApi";
import { run, runData, type ActionData, type ActionResult } from "@/app/provider/_components/action";
import type { SettlementLine } from "./data/settlements";
import { toSettlementLines } from "./mappers";

const TICKET_MESSAGES: Record<string, string> = {
  TOO_MANY_OPEN_TICKETS: "You have too many open support requests. Close one first.",
};

export function useSettlementActions() {
  const [createTicket] = useCreateProviderTicketMutation();
  const [loadLines] = useLazyGetProviderSettlementLinesQuery();
  return {
    /** Opens a support ticket for Beverly. `key` is created once per question so a retry does not duplicate it. */
    askBeverly: (subject: string, message: string, key: string): Promise<ActionResult> =>
      run(
        () => createTicket({ body: { subject, category: "other", message }, idempotencyKey: key || newIdempotencyKey() }).unwrap(),
        TICKET_MESSAGES,
      ),
    loadSettlementLines: (month: string): Promise<ActionData<SettlementLine[]>> =>
      runData(async () => toSettlementLines((await loadLines(month).unwrap()).data)),
  };
}
