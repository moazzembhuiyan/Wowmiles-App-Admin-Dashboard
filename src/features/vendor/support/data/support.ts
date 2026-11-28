export type RequestStatus = "Open" | "Waiting on Beverly" | "Closed";
export type SupportTab = "All" | "Open" | "Closed";

export type Message = { id: string; who: string; initials: string; when: string; text: string; mine: boolean };

export type SupportRequest = {
  id: string;
  subject: string;
  about: string;
  opened: string;
  lastReply: string;
  status: RequestStatus;
  /** The first message the vendor sent. */
  message: string;
};

export const aboutOptions = ["Commissions", "Network", "Services", "Contract", "Team", "Other"];

export const tabOf = (status: RequestStatus): SupportTab => (status === "Closed" ? "Closed" : "Open");

export const requests: SupportRequest[] = [
  { id: "SUP-2026-214", subject: "October statement — Business Saver line", about: "Commissions", opened: "6 Nov 2026", lastReply: "Beverly, 2h ago", status: "Open", message: "The Business Saver line on CON-2026-10 shows 54 reservations at €148,900. Our own report has 54 reservations at €138,000. Booking WM-47812 looks like it was counted at the wrong value." },
  { id: "SUP-2026-209", subject: "Introduce us to Adriatic Holidays", about: "Network", opened: "4 Nov 2026", lastReply: "You, 1 day ago", status: "Waiting on Beverly", message: "We would like an introduction to Adriatic Holidays ahead of the winter season." },
  { id: "SUP-2026-201", subject: "Dubai Connect hotel — still in review", about: "Services", opened: "1 Nov 2026", lastReply: "Beverly, 3 days ago", status: "Open", message: "Our Dubai Connect hotel service has been in review for a week. Is anything missing from our side?" },
  { id: "SUP-2026-188", subject: "Can we change our commission rate?", about: "Contract", opened: "12 Oct 2026", lastReply: "Beverly, 20 days ago", status: "Closed", message: "Is it possible to renegotiate our commission rate before the next renewal?" },
  { id: "SUP-2026-022", subject: "Add Rania to billing", about: "Team", opened: "4 Jan 2026", lastReply: "Beverly, 4 Jan 2026", status: "Closed", message: "Please give Rania Khalil access to statements and invoices." },
  { id: "SUP-2026-171", subject: "Logo not showing on our listings", about: "Services", opened: "9 Sep 2026", lastReply: "Beverly, 8 Sep 2026", status: "Closed", message: "Our updated logo is not appearing on the agent app." },
  { id: "SUP-2026-160", subject: "Question about the Q3 statement", about: "Commissions", opened: "2 Sep 2026", lastReply: "Beverly, 3 Sep 2026", status: "Closed", message: "Can you explain the adjustment line on the Q3 statement?" },
  { id: "SUP-2026-142", subject: "Add a second payout account", about: "Contract", opened: "18 Aug 2026", lastReply: "Beverly, 19 Aug 2026", status: "Closed", message: "We need to add a second bank account for payouts." },
  { id: "SUP-2026-131", subject: "Agent complaint about a missed bonus", about: "Network", opened: "2 Aug 2026", lastReply: "Beverly, 4 Aug 2026", status: "Closed", message: "An agent says the summer campaign bonus did not apply to their booking." },
  { id: "SUP-2026-118", subject: "Update our company address", about: "Other", opened: "15 Jul 2026", lastReply: "Beverly, 15 Jul 2026", status: "Closed", message: "We have moved offices and need the address on file updated." },
  { id: "SUP-2026-099", subject: "How do campaign budgets bill?", about: "Commissions", opened: "28 Jun 2026", lastReply: "Beverly, 29 Jun 2026", status: "Closed", message: "Do campaign budgets appear on the monthly statement or separately?" },
];

export const getRequest = (id: string) => requests.find((r) => r.id === id);

const beverly = (id: string, when: string, text: string): Message => ({ id, who: "Amira Nasser · Beverly", initials: "AN", when, text, mine: false });

/** Seed conversation for a request: the vendor's opening message plus any Beverly replies. */
export function seedThread(request: SupportRequest): Message[] {
  const opening: Message = { id: `${request.id}-0`, who: "Farah Saeed", initials: "FS", when: request.opened, text: request.message, mine: true };
  if (request.id !== "SUP-2026-214") return [opening];
  return [
    opening,
    beverly("a", "6 Nov, 15:02", "Thanks Farah — WM-47812 came through at €12,740 instead of €1,840. Looks like a transposed figure from the agency. I am checking with Gulf Horizon now."),
    beverly("b", "Today, 08:41", "Confirmed. The agency agrees the correct value is €1,840. We will post a reversal of €109 on your November statement. Nothing changes for the agent — the miles already issued stay with them."),
  ];
}
