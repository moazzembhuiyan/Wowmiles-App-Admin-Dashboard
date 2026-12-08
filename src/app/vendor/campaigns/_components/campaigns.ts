export type CampaignStatus =
  | "Running"
  | "Paused"
  | "Scheduled"
  | "Needs a budget"
  | "Draft"
  | "In review"
  | "Rejected"
  | "Budget spent"
  | "Ended";
export type CampaignTab = "All" | "Running" | "Scheduled" | "Ended";

/** Figures from the backend's campaign stats; the comparison is against the same number of days before launch. */
export type Results = {
  reservations: [now: number, before: number];
  awaiting: number;
  bonusMiles: number;
  /** Euro cost per approved reservation; null when none approved yet. */
  costPerReservation: number | null;
  topAgencies: { name: string; reservations: number; bonusMiles: number }[];
  /** True when the current spend rate would use the whole budget before the end date. */
  exhaustsEarly: boolean;
};

export type Campaign = {
  id: string;
  name: string;
  /** Short timing note shown under the name, e.g. "Ends 30 Nov 2026". */
  timing: string;
  /** Period shown in the detail subtitle. */
  period: string;
  appliesTo: string;
  /** Number of services the campaign covers; 0 means every live service. */
  services: number;
  multiplier: string;
  /** Euro; null when no budget is set. */
  budget: number | null;
  spent: number;
  status: CampaignStatus;
  /** Admin paused it, so the supplier cannot resume. */
  pausedByAdmin: boolean;
  reviewNote: string;
  /** Raw values the edit form starts from. */
  startsOn: string;
  endsOn: string;
  multiplierValue: number;
  serviceIds: string[];
  results?: Results;
};

export const tabOf: Record<CampaignStatus, CampaignTab | null> = {
  Running: "Running",
  Paused: "Running",
  Scheduled: "Scheduled",
  "Needs a budget": null,
  Draft: null,
  "In review": null,
  Rejected: null,
  "Budget spent": "Ended",
  Ended: "Ended",
};

/** Statuses the backend lets the supplier edit, launch or submit. */
export const EDITABLE_STATUSES: CampaignStatus[] = ["Draft", "Needs a budget", "Rejected"];

export const multiplierOptions = ["1.5×", "2×", "3×"];
export const ALL_SERVICES = "All live services";

/** Cost of one extra mile to the vendor, in euro. */
export const MILE_COST = 0.1;

export const eur = (n: number) => (Number.isFinite(n) ? `€${Math.round(n).toLocaleString("en")}` : "Unlimited");
