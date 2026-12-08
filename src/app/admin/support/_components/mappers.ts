import { can } from "@/config/permissions";
import type {
  ApiSupportOwner,
  ApiTicket,
  ApiTicketMessage,
  ApiTicketPriority,
  ApiTicketStatus,
} from "@/redux/api/supportApi";
import { parseApiError } from "@/utils/customMessage";
import type { AgeTone, Message, Owner, Ticket, TicketCounts, TicketPriority, TicketStatus } from "./types";

const STATUS: Record<ApiTicketStatus, TicketStatus> = { open: "Open", pending: "Waiting", closed: "Resolved" };
const PRIORITY: Record<ApiTicketPriority, TicketPriority> = { low: "Low", medium: "Normal", high: "High", urgent: "Urgent" };
export const PRIORITY_VALUE: Record<TicketPriority, ApiTicketPriority> = { Low: "low", Normal: "medium", High: "high", Urgent: "urgent" };
export const STATUS_VALUE: Record<TicketStatus, ApiTicketStatus> = { Open: "open", Waiting: "pending", Resolved: "closed" };

export function ago(iso: string): string {
  const mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 2) return "Just now";
  if (mins < 60) return `${mins} minutes ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.round(hours / 24);
  return days === 1 ? "Yesterday" : `${days} days ago`;
}

export function toTicket(t: ApiTicket): Ticket {
  const overdue = !!t.slaDueAt && new Date(t.slaDueAt).getTime() < Date.now() && t.status === "open";
  const tone: AgeTone = overdue ? "red" : t.status === "open" ? "amber" : "green";
  return {
    id: t.id,
    ref: t.publicId ?? t.id.slice(-6).toUpperCase(),
    subject: t.subject ?? "Support request",
    from: t.requester?.name ?? "Unknown",
    org: t.requester?.agencyName ?? "",
    about: t.related?.publicId ?? t.related?.type ?? t.category ?? "General",
    raised: ago(t.createdAt),
    owner: t.assignee?.name ?? "Unassigned",
    assigneeId: t.assignee?.id ?? null,
    tone,
    status: STATUS[t.status],
    priority: PRIORITY[t.priority] ?? "Normal",
  };
}

export function toCounts(meta: Record<string, unknown> | undefined): TicketCounts {
  const c = (meta?.counts ?? {}) as Record<string, number>;
  return { Open: c.open ?? 0, Waiting: c.waiting ?? 0, Resolved: c.resolved ?? 0 };
}

export const toMessage = (m: ApiTicketMessage): Message => ({
  who: m.sender?.role === "admin" ? `${m.sender.name ?? "Support"} · WowMiles` : (m.sender?.name ?? "System"),
  when: ago(m.createdAt),
  staff: m.sender?.role === "admin",
  text: m.text ?? "",
});

/** Active admins whose role can act on tickets (read-only and finance roles are left out). */
export const toOwners = (team: ApiSupportOwner[] = []): Owner[] =>
  team
    .filter((m) => m.status === "active" && can(m.adminRole, "support.write"))
    .map((m) => ({ id: m.id, name: m.name, email: m.email }));

const MESSAGES: Record<string, string> = {
  TICKET_CLOSED: "This ticket is resolved. Reopen it to reply.",
  TICKET_NOT_FOUND: "This ticket no longer exists.",
  ADMIN_READ_ONLY: "Your role has read-only access.",
  ADMIN_PERMISSION_DENIED: "Your role cannot do this.",
  HTTP_404: "This item no longer exists.",
  HTTP_409: "This was changed by someone else. Refresh and try again.",
};

/** Same readable messages the server actions returned. */
export function ticketError(err: unknown) {
  const p = parseApiError(err);
  return MESSAGES[p.code] ?? p.message;
}
