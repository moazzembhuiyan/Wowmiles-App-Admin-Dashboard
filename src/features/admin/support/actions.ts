"use server";

import { runAction } from "@/features/admin/action-kit";
import { api } from "@/lib/api";
import { PRIORITY_VALUE, STATUS_VALUE } from "./api";
import type { TicketPriority, TicketStatus } from "./types";

const MESSAGES: Record<string, string> = {
  TICKET_CLOSED: "This ticket is resolved. Reopen it to reply.",
  TICKET_NOT_FOUND: "This ticket no longer exists.",
};

const PATHS = ["/support"];

export async function resolveTicket(id: string) {
  return runAction(() => api(`/tickets/${id}/close`, { method: "POST", body: {} }), [...PATHS, `/support/${id}`], MESSAGES);
}

export async function replyToTicket(id: string, text: string) {
  return runAction(() => api("/messages", { method: "POST", body: { chatId: id, text } }), [`/support/${id}`], MESSAGES);
}

/** Applies the owner, status and priority chosen in the assign dialog; only changed values are sent. */
export async function updateTicket(
  id: string,
  change: { assigneeId?: string; status?: TicketStatus; priority?: TicketPriority },
) {
  return runAction(
    async () => {
      if (change.assigneeId) await api(`/chats/${id}/assign`, { method: "PATCH", body: { assignee: change.assigneeId } });
      if (change.priority) await api(`/chats/${id}/priority`, { method: "PATCH", body: { priority: PRIORITY_VALUE[change.priority] } });
      if (change.status) {
        await api(`/chats/${id}/status`, { method: "PATCH", body: { status: STATUS_VALUE[change.status] } });
      }
    },
    [...PATHS, `/support/${id}`],
    MESSAGES,
  );
}
