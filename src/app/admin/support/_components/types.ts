export type TicketStatus = "Open" | "Waiting" | "Resolved";
export type TicketPriority = "Low" | "Normal" | "High" | "Urgent";
export type AgeTone = "amber" | "red" | "green";

export type Ticket = {
  /** Backend id, used in URLs and writes. */
  id: string;
  /** Public reference such as TCK-1042. */
  ref: string;
  subject: string;
  from: string;
  org: string;
  about: string;
  raised: string;
  /** "Unassigned" or the admin's name. */
  owner: string;
  assigneeId: string | null;
  tone: AgeTone;
  status: TicketStatus;
  priority: TicketPriority;
};

export type Message = { who: string; when: string; staff: boolean; text: string };

export type TicketCounts = Record<TicketStatus, number>;

export type Owner = { id: string; name: string; email?: string };

export const STATUSES: TicketStatus[] = ["Open", "Waiting", "Resolved"];
export const PRIORITIES: TicketPriority[] = ["Low", "Normal", "High", "Urgent"];
