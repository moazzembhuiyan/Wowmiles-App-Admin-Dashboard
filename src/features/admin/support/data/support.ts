export type TicketStatus = "Open" | "Waiting" | "Resolved";
export type TicketPriority = "Low" | "Normal" | "High";
export type AgeTone = "amber" | "red" | "green";

export type Ticket = {
  id: string; // e.g. TCK-2026-0412
  subject: string;
  from: string;
  org: string;
  about: string;
  raised: string;
  owner: string; // "Unassigned" or name
  tone: AgeTone;
  status: TicketStatus;
  priority: TicketPriority;
  kind: "ticket" | "dispute";
};

export const STATUSES: TicketStatus[] = ["Open", "Waiting", "Resolved"];
export const PRIORITIES: TicketPriority[] = ["Low", "Normal", "High"];
export const OWNERS = ["Unassigned", "Marco Bellini · Operations", "Sara Haddad · Operations", "Amira Nasser · Finance"];

export const tickets: Ticket[] = [
  { id: "TCK-2026-0412", subject: "Miles not credited after approval", from: "Prosenjit Banik", org: "Gulf Horizon Travel", about: "Booking WM-48210", raised: "2 hours ago", owner: "Unassigned", tone: "amber", status: "Open", priority: "Normal", kind: "ticket" },
  { id: "TCK-2026-0409", subject: "Reward never arrived", from: "Sofia Marchetti", org: "Beverly Travel", about: "Redemption RDM-0388", raised: "Yesterday", owner: "Marco Bellini", tone: "amber", status: "Open", priority: "High", kind: "dispute" },
  { id: "TCK-2026-0407", subject: "Invoice query on November", from: "MSC Cruises", org: "MSC Cruises", about: "INV-2026-0418", raised: "Yesterday", owner: "Sara Haddad", tone: "amber", status: "Open", priority: "Normal", kind: "ticket" },
  { id: "TCK-2026-0404", subject: "Cannot upload confirmation", from: "Thomas Keller", org: "Keller Reisen", about: "Booking WM-48044", raised: "2 days ago", owner: "Marco Bellini", tone: "red", status: "Open", priority: "High", kind: "ticket" },
  { id: "TCK-2026-0398", subject: "Agency staff left, transfer miles", from: "Gulf Horizon Travel", org: "Gulf Horizon Travel", about: "Wallet", raised: "4 days ago", owner: "Unassigned", tone: "green", status: "Waiting", priority: "Low", kind: "ticket" },
  { id: "TCK-2026-0391", subject: "Subscription upgrade question", from: "Emirates", org: "Emirates", about: "Airline plan", raised: "1 week ago", owner: "Sara Haddad", tone: "green", status: "Waiting", priority: "Low", kind: "ticket" },
  { id: "TCK-2026-0388", subject: "Duplicate booking reference", from: "Layla Hamdan", org: "Dune Travel", about: "Booking WM-47990", raised: "1 week ago", owner: "Marco Bellini", tone: "green", status: "Resolved", priority: "Normal", kind: "ticket" },
  { id: "TCK-2026-0380", subject: "Wrong commission rate shown", from: "Hilton Hotels", org: "Hilton Hotels", about: "Vendor terms", raised: "2 weeks ago", owner: "Amira Nasser", tone: "green", status: "Resolved", priority: "Normal", kind: "ticket" },
];

export const ticketCounts = { Open: 12, Waiting: 4, Resolved: 318 } as const;

export type Message = { who: string; when: string; staff: boolean; text: string };

export const conversation: Message[] = [
  { who: "Prosenjit Banik", when: "2 hours ago", staff: false, text: "My booking WM-48210 was approved yesterday but the 150 miles have not shown up in my balance. It still says pending." },
  { who: "Marco Bellini · Beverly", when: "1 hour ago", staff: true, text: "Thanks, I can see the approval. Checking whether the ledger entry was written." },
  { who: "Prosenjit Banik", when: "12 minutes ago", staff: false, text: "Still pending on my side. The booking detail screen shows approved." },
];

export function getTicket(id: string) {
  return tickets.find((t) => t.id === id);
}
