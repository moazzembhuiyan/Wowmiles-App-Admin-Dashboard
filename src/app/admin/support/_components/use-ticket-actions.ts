"use client";

import {
  useAssignTicketMutation,
  useCloseTicketMutation,
  useReplyToTicketMutation,
  useSetTicketPriorityMutation,
  useSetTicketStatusMutation,
} from "@/redux/api/supportApi";
import { PRIORITY_VALUE, STATUS_VALUE, ticketError } from "./mappers";
import type { TicketPriority, TicketStatus } from "./types";

export type ActionResult = { ok: true } | { ok: false; error: string };

async function run(call: () => Promise<unknown>): Promise<ActionResult> {
  try {
    await call();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: ticketError(e) };
  }
}

/** The ticket writes, returning `{ ok, error }` like the old server actions. */
export function useTicketActions() {
  const [close] = useCloseTicketMutation();
  const [reply] = useReplyToTicketMutation();
  const [assign] = useAssignTicketMutation();
  const [setPriority] = useSetTicketPriorityMutation();
  const [setStatus] = useSetTicketStatusMutation();

  return {
    resolveTicket: (id: string) => run(() => close(id).unwrap()),
    replyToTicket: (id: string, text: string) => run(() => reply({ id, text }).unwrap()),
    /** Applies the owner, status and priority chosen in the assign dialog; only changed values are sent. */
    updateTicket: (id: string, change: { assigneeId?: string; status?: TicketStatus; priority?: TicketPriority }) =>
      run(async () => {
        if (change.assigneeId) await assign({ id, assignee: change.assigneeId }).unwrap();
        if (change.priority) await setPriority({ id, priority: PRIORITY_VALUE[change.priority] }).unwrap();
        if (change.status) await setStatus({ id, status: STATUS_VALUE[change.status] }).unwrap();
      }),
  };
}
