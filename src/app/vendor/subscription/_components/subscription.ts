export type Plan = {
  id: string;
  name: string;
  fee: number;
  blurb: string;
};

/** Plans a vendor can move between; the current one is negotiated with Beverly. */
export const PLANS: Plan[] = [
  { id: "partner", name: "Partner", fee: 3000, blurb: "Up to 10 services, standard reporting" },
  { id: "airline", name: "Airline", fee: 8000, blurb: "Unlimited services, campaigns and statements" },
  { id: "enterprise", name: "Enterprise", fee: 15000, blurb: "Multi-brand groups with a dedicated manager" },
];

export const CURRENT_PLAN_ID = "airline";
export const RENEWAL_DATE = "1 Jan 2027";

export const coverage = [
  { label: "Listing in the agent directory", sub: "Seen by every approved agency" },
  { label: "Unlimited services", sub: "Fare classes, add-ons, contracts" },
  { label: "Campaigns", sub: "Run your own multiplier offers" },
  { label: "Reporting and statements", sub: "Monthly, downloadable" },
].map((row) => ({ ...row, value: "Included" }));

export const yearToDate = [
  { label: "Reservations tracked", sub: "Across 7 services", value: "2,814" },
  { label: "Agencies that sold you", sub: "Of 312 on the platform", value: "46" },
  { label: "Campaigns run", sub: "1 still running", value: "4" },
];

export const agreement = [
  { label: "Launch offer", sub: "First year free · ends 13 Feb 2027", value: "−€8,000" },
  { label: "Signed", sub: "by Farah Saeed", value: "18 Dec 2025" },
  { label: "Term", sub: "Auto-renews", value: "12 months" },
  { label: "Notice to cancel", sub: "Before 1 Dec 2026", value: "30 days" },
];
