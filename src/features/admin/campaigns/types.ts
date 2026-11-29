export type CampaignStatus = "Live" | "Scheduled" | "Blocked" | "Ended";

export type Campaign = {
  id: string;
  name: string;
  publisher: string;
  type: string;
  appliesTo: string;
  period: string;
  periodLong: string;
  daysNote: string;
  budget: number | null;
  used: number;
  status: CampaignStatus;
  /** The backend only ends approved, active or paused campaigns. */
  canEnd?: boolean;
  bookings: number;
  agents: number;
  extraMiles: number;
  growth: string;
  counts: string;
  category: string;
  cap: string;
  forecast?: string;
};

export type SupplierCampaign = {
  id: string;
  title: string;
  vendor: string;
  vendorSub: string;
  type: string;
  period: string;
  periodSub: string;
  budgetOffered: string;
  budgetSub: string;
  message: string;
  basedOn: string;
  expectedBookings: string;
  normalMiles: string;
  normalSub: string;
  extraMiles: string;
  extraSub: string;
  budgetNeeded: string;
  budgetNeededSub: string;
  published: string;
  headline: string;
  blockedNote: string;
  /** Backend state, so the page can offer pause or resume. */
  paused: boolean;
};

/** URL `?tab=` values; each maps to a status label below. */
export const CAMPAIGN_TABS = ["live", "scheduled", "blocked", "ended"] as const;
export type CampaignTab = (typeof CAMPAIGN_TABS)[number];

export const campaignStatuses: CampaignStatus[] = ["Live", "Scheduled", "Blocked", "Ended"];
export const campaignTypes = ["All types", "Double miles", "1.5× miles", "3× miles"];
export const typeOptions = ["Double miles", "1.5× miles", "3× miles"];
export const MULTIPLIER: Record<string, number> = { "Double miles": 2, "1.5× miles": 1.5, "3× miles": 3 };
