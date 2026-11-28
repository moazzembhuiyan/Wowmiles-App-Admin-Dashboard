export type CampaignStatus = "Running" | "Paused" | "Scheduled" | "Needs a budget" | "Budget spent" | "Ended";
export type CampaignTab = "All" | "Running" | "Scheduled" | "Ended";

/** Before/after figures for the "Is it working?" panel. */
export type Results = {
  reservations: [now: number, before: number];
  trackedValue: [now: number, before: number];
  agencies: [now: number, before: number];
};

export type Campaign = {
  id: string;
  name: string;
  /** Short timing note shown under the name, e.g. "Ends 30 Nov 2026". */
  timing: string;
  /** Period shown in the detail subtitle. */
  period: string;
  appliesTo: string;
  /** Number of services the campaign covers, for the detail panel. */
  services: number;
  multiplier: string;
  budget: number | null;
  spent: number;
  status: CampaignStatus;
  results?: Results;
};

export const campaigns: Campaign[] = [
  { id: "double-miles-emirates", name: "Double miles on Emirates", timing: "Ends 30 Nov 2026", period: "1–30 Nov 2026", appliesTo: "All flight services", services: 4, multiplier: "2×", budget: 4000, spent: 1840, status: "Running", results: { reservations: [184, 121], trackedValue: [368400, 248900], agencies: [38, 31] } },
  { id: "group-bookings-bonus", name: "Group bookings bonus", timing: "Ends 31 Dec 2026", period: "1 Oct–31 Dec 2026", appliesTo: "Group bookings 10+", services: 2, multiplier: "1.5×", budget: 1200, spent: 640, status: "Running", results: { reservations: [64, 49], trackedValue: [96200, 71800], agencies: [19, 15] } },
  { id: "dubai-connect-push", name: "Dubai Connect push", timing: "Starts 1 Dec 2026", period: "1–31 Dec 2026", appliesTo: "Dubai Connect hotel", services: 1, multiplier: "3×", budget: 800, spent: 0, status: "Scheduled" },
  { id: "winter-sun", name: "Winter sun 2×", timing: "Draft", period: "Dates not set", appliesTo: "Economy Saver, Flex", services: 2, multiplier: "2×", budget: null, spent: 0, status: "Needs a budget" },
  { id: "business-saver-boost", name: "Business Saver boost", timing: "Ended 31 Oct 2026", period: "1–31 Oct 2026", appliesTo: "Business Saver", services: 1, multiplier: "1.5×", budget: 2500, spent: 2500, status: "Budget spent", results: { reservations: [250, 188], trackedValue: [412000, 301500], agencies: [41, 33] } },
  { id: "summer-2x", name: "Summer 2×", timing: "Ended 31 Aug 2026", period: "1 Jun–31 Aug 2026", appliesTo: "All services", services: 9, multiplier: "2×", budget: 2400, spent: 2400, status: "Ended", results: { reservations: [240, 170], trackedValue: [388000, 262000], agencies: [44, 32] } },
  { id: "spring-city-breaks", name: "Spring city breaks", timing: "Ended 31 May 2026", period: "1 Mar–31 May 2026", appliesTo: "City break packages", services: 3, multiplier: "1.5×", budget: 1500, spent: 1320, status: "Ended", results: { reservations: [132, 101], trackedValue: [201000, 148000], agencies: [27, 22] } },
  { id: "early-bird-flex", name: "Early bird Flex", timing: "Ended 15 Apr 2026", period: "1–15 Apr 2026", appliesTo: "Flex", services: 1, multiplier: "2×", budget: 900, spent: 780, status: "Ended", results: { reservations: [78, 60], trackedValue: [117000, 90500], agencies: [21, 18] } },
  { id: "new-year-launch", name: "New year launch", timing: "Ended 31 Jan 2026", period: "1–31 Jan 2026", appliesTo: "All flight services", services: 4, multiplier: "1.5×", budget: 1000, spent: 1000, status: "Ended", results: { reservations: [100, 78], trackedValue: [150000, 112000], agencies: [24, 20] } },
];

export const tabOf: Record<CampaignStatus, CampaignTab | null> = {
  Running: "Running",
  Paused: "Running",
  Scheduled: "Scheduled",
  "Needs a budget": null,
  "Budget spent": "Ended",
  Ended: "Ended",
};

export const getCampaign = (id: string) => campaigns.find((c) => c.id === id);

export const multiplierOptions = ["1.5×", "2×", "3×"];
export const appliesToOptions = ["All flight services", "All hotel services", "All services", "Group bookings 10+"];
export const visibilityOptions = ["Every agency", "Gold and above", "Platinum only"];
export const budgetEndOptions = ["Stop the campaign", "Pause and notify me"];

/** Cost of one extra mile to the vendor, in euro. */
export const MILE_COST = 0.1;

export const eur = (n: number) => `€${Math.round(n).toLocaleString("en")}`;
