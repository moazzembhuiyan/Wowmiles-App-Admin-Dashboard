export type RequestStatus = "Open" | "Waiting on Beverly" | "Closed";
export type SupportTab = "All" | "Open" | "Closed";

export type Message = { id: string; who: string; initials: string; when: string; text: string; mine: boolean };

export type SupportRequest = {
  /** Backend ticket id, used in URLs and calls. */
  id: string;
  /** Public reference such as SUP-1007. */
  reference: string;
  subject: string;
  about: string;
  opened: string;
  lastReply: string;
  status: RequestStatus;
};

/** Topics the supplier can pick, and the ticket category each one maps to. */
export const ABOUT_CATEGORIES: Record<string, string> = {
  Commissions: "billing",
  Campaigns: "campaign",
  Bookings: "booking",
  Account: "account",
  Technical: "technical",
  Other: "other",
};

export const aboutOptions = Object.keys(ABOUT_CATEGORIES);

export const tabOf = (status: RequestStatus): SupportTab => (status === "Closed" ? "Closed" : "Open");
