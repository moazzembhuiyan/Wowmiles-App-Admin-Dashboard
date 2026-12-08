export type BookingStatus = "Overdue" | "Awaiting supplier" | "Confirmed";

export type Booking = {
  /** Backend id, the route id. */
  id: string;
  /** Public reference shown to people, e.g. WM-10412. */
  ref: string;
  agency: string;
  agencyCity: string;
  agent: string;
  property: string;
  supplier: string;
  service: string;
  value: number; // EUR
  /** Amount in the currency the agent paid in, already formatted, e.g. "AED 11,600". */
  paid: string;
  /** Miles the booking earns (estimate until approved). */
  miles: number;
  /** Supplier commission in EUR and its rate in percent. */
  commission: number;
  ratePct: number;
  milesPerEur: number;
  waitingDays: number;
  status: BookingStatus;
  /** Backend status, for the decision card. */
  claimStatus: string;
  supplierRef: string;
  travel: string;
  registered: string;
  file: string;
  fileUrl: string;
  reminders: string;
};

export const eur = (n: number) => `€${Math.round(n).toLocaleString("en")}`;

/** Admin-facing reasons for a correction request, mapped to the backend reason codes. */
export const correctionReasons: { code: string; label: string }[] = [
  { code: "value_mismatch", label: "The amount paid does not match the evidence" },
  { code: "reference_missing", label: "The booking reference is missing or unreadable" },
  { code: "dates_mismatch", label: "The travel dates do not match" },
  { code: "evidence_unreadable", label: "The evidence is unreadable or incomplete" },
  { code: "other", label: "Something else" },
];

export type Appeal = {
  id: string;
  /** Booking reference, e.g. WM-10412. */
  ref: string;
  agency: string;
  agent: string;
  supplier: string;
  raised: string;
  miles: number;
  agentValue: number;
  supplierValue: number;
  waitingDays: number;
  status: string;
  rejectedOn: string;
  rejectedBy: string;
  reason: string;
  supplierSaid: string;
  supplierFile: string;
  supplierUploaded: string;
  agentSaid: string;
  agentFile: string;
  agentUploaded: string;
  /** Appeals that can still be decided. */
  decidable: boolean;
  /** Custom decisions are capped by this booking value in EUR. */
  maxAward: number;
  currency: string;
  /** What the admin already decided, or asked for. */
  decision: "agent" | "supplier" | "custom" | "evidence" | null;
};

export type ReversalStatus = "To process" | "Nothing to recover" | "Completed" | "Partly recovered";
export type Reversal = {
  id: string;
  ref: string;
  agency: string;
  supplier: string;
  issued: number;
  unspent: number;
  credit: number;
  status: ReversalStatus;
  cancelled: string;
  /** Open shortfall to close, if any. */
  shortfallId: string | null;
};

export const BOOKING_TABS = { overdue: "Overdue", awaiting: "Awaiting supplier", confirmed: "Confirmed" } as const;
export type BookingTab = keyof typeof BOOKING_TABS;
export const isBookingTab = (v: string | undefined): v is BookingTab => !!v && v in BOOKING_TABS;
export const toBookingTab = (v: string | undefined): BookingTab => (v && v in BOOKING_TABS ? (v as BookingTab) : "overdue");

export const REVERSAL_TABS = { to_process: "To process", partly_recovered: "Partly recovered", completed: "Completed" } as const;
export type ReversalTab = keyof typeof REVERSAL_TABS;
export const toReversalTab = (v: string | undefined): ReversalTab => (v && v in REVERSAL_TABS ? (v as ReversalTab) : "to_process");
