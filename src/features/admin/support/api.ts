import { api } from "@/lib/api";
import { pageInfo, type PageInfo, type PageParams } from "@/lib/paging";
import type { ApiTeamMember } from "@/features/admin/team/api";
import { can, type AdminRole } from "@/features/auth/permissions";
import type { AgeTone, Message, Owner, Ticket, TicketCounts, TicketPriority, TicketStatus } from "./types";

type ApiTicket = {
  id: string;
  publicId?: string;
  subject?: string;
  category?: string;
  priority: "low" | "medium" | "high" | "urgent";
  status: "open" | "pending" | "closed";
  slaDueAt?: string | null;
  createdAt: string;
  related?: { type: string; publicId?: string } | null;
  requester?: { name?: string; agencyName?: string | null } | null;
  assignee?: { id: string; name: string } | null;
};

const STATUS: Record<ApiTicket["status"], TicketStatus> = { open: "Open", pending: "Waiting", closed: "Resolved" };
const PRIORITY: Record<ApiTicket["priority"], TicketPriority> = { low: "Low", medium: "Normal", high: "High", urgent: "Urgent" };
export const PRIORITY_VALUE: Record<TicketPriority, ApiTicket["priority"]> = { Low: "low", Normal: "medium", High: "high", Urgent: "urgent" };
export const STATUS_VALUE: Record<TicketStatus, ApiTicket["status"]> = { Open: "open", Waiting: "pending", Resolved: "closed" };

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

export async function listTickets(paging: PageParams): Promise<{ tickets: Ticket[]; counts: TicketCounts; page: PageInfo }> {
  const { data, meta } = await api<ApiTicket[]>("/admin/tickets", { query: { ...paging } });
  const c = (meta?.counts ?? {}) as Record<string, number>;
  return { tickets: data.map(toTicket), counts: { Open: c.open ?? 0, Waiting: c.waiting ?? 0, Resolved: c.resolved ?? 0 }, page: pageInfo(meta, paging, data.length) };
}

type ApiMessage = { text?: string; createdAt: string; sender?: { name?: string; role?: string } | null };

export async function getTicketDetail(id: string): Promise<{ ticket: Ticket; messages: Message[] }> {
  const [{ data: ticket }, { data: msgs }] = await Promise.all([
    api<ApiTicket>(`/admin/tickets/${id}`),
    api<ApiMessage[]>(`/messages/chat/${id}`, { query: { limit: 100, sort: "createdAt" } }),
  ]);
  return {
    ticket: toTicket(ticket),
    messages: msgs.map((m) => ({
      who: m.sender?.role === "admin" ? `${m.sender.name ?? "Support"} · WowMiles` : (m.sender?.name ?? "System"),
      when: ago(m.createdAt),
      staff: m.sender?.role === "admin",
      text: m.text ?? "",
    })),
  };
}

/** Active admins whose role can act on tickets (read-only and finance roles are left out). */
export async function listOwners(): Promise<Owner[]> {
  const { data } = await api<ApiTeamMember[]>("/admin/team", { query: { limit: 100 } });
  return data
    .filter((m) => m.status === "active" && can(m.adminRole as AdminRole, "support.write"))
    .map((m) => ({ id: m.id, name: m.name, email: m.email }));
}
