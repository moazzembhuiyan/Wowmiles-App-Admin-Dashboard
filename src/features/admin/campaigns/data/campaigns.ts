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
  bookings: number;
  agents: number;
  extraMiles: number;
  growth: string;
  counts: string;
  category: string;
  cap: string;
  forecast?: string;
};

export const campaigns: Campaign[] = [
  { id: "c1", name: "Double miles on Emirates", publisher: "Emirates", type: "Double miles", appliesTo: "Emirates · all flights", period: "1–30 Nov", periodLong: "1–30 November 2026", daysNote: "14 days remaining", budget: 4000, used: 1840, status: "Live", bookings: 122, agents: 64, extraMiles: 18400, growth: "Up 38% on October", counts: "Bookings only", category: "All categories", cap: "Unlimited", forecast: "At the current rate this runs out around 24 November, six days before the campaign ends." },
  { id: "c2", name: "Group bookings bonus", publisher: "Emirates", type: "1.5× miles", appliesTo: "Group bookings 10+", period: "1–31 Dec", periodLong: "1–31 December 2026", daysNote: "Starts in 38 days", budget: 1200, used: 0, status: "Live", bookings: 0, agents: 0, extraMiles: 0, growth: "New this month", counts: "Bookings only", category: "Groups", cap: "Unlimited" },
  { id: "c3", name: "Dubai Connect push", publisher: "Emirates", type: "3× miles", appliesTo: "Dubai Connect hotel", period: "1–31 Dec", periodLong: "1–31 December 2026", daysNote: "Starts in 38 days", budget: 800, used: 0, status: "Scheduled", bookings: 0, agents: 0, extraMiles: 0, growth: "Not started", counts: "Bookings only", category: "Hotels", cap: "500 miles" },
  { id: "c4", name: "Winter sun 2×", publisher: "Hilton", type: "Double miles", appliesTo: "Hilton · UAE resorts", period: "1 Dec–28 Feb", periodLong: "1 December 2026 – 28 February 2027", daysNote: "Blocked, no budget set", budget: null, used: 0, status: "Blocked", bookings: 0, agents: 0, extraMiles: 0, growth: "Not started", counts: "Bookings only", category: "Hotels", cap: "None set" },
  { id: "c5", name: "Academy launch", publisher: "Beverly", type: "Bonus miles", appliesTo: "All agents", period: "1–14 Oct", periodLong: "1–14 October 2026", daysNote: "Ended 14 October", budget: 2000, used: 2000, status: "Ended", bookings: 0, agents: 412, extraMiles: 20000, growth: "Fully spent", counts: "Course completions", category: "All categories", cap: "500 miles" },
  { id: "c6", name: "Summer 2×", publisher: "Emirates", type: "Double miles", appliesTo: "Emirates · all flights", period: "1–31 Aug", periodLong: "1–31 August 2026", daysNote: "Ended 31 August", budget: 2400, used: 2310, status: "Ended", bookings: 168, agents: 91, extraMiles: 23100, growth: "Up 22% on July", counts: "Bookings only", category: "All categories", cap: "Unlimited" },
  { id: "c7", name: "Spring city breaks", publisher: "Accor", type: "1.5× miles", appliesTo: "Accor · Europe", period: "1–31 May", periodLong: "1–31 May 2026", daysNote: "Ended 31 May", budget: 1500, used: 1380, status: "Ended", bookings: 96, agents: 58, extraMiles: 13800, growth: "Up 12% on April", counts: "Bookings only", category: "Hotels", cap: "Unlimited" },
  { id: "c8", name: "Cruise season opener", publisher: "MSC Cruises", type: "Double miles", appliesTo: "MSC · Mediterranean", period: "1–30 Apr", periodLong: "1–30 April 2026", daysNote: "Ended 30 April", budget: 3000, used: 2740, status: "Ended", bookings: 74, agents: 41, extraMiles: 27400, growth: "Up 31% on March", counts: "Bookings only", category: "Cruises", cap: "Unlimited" },
  { id: "c9", name: "Ramadan stays", publisher: "Beverly", type: "Bonus miles", appliesTo: "All agents", period: "1–30 Mar", periodLong: "1–30 March 2026", daysNote: "Ended 30 March", budget: 1000, used: 960, status: "Ended", bookings: 58, agents: 33, extraMiles: 9600, growth: "Up 9% on February", counts: "Bookings only", category: "Hotels", cap: "300 miles" },
  { id: "c10", name: "New year flights", publisher: "Qatar Airways", type: "Double miles", appliesTo: "Qatar · all flights", period: "1–31 Jan", periodLong: "1–31 January 2026", daysNote: "Ended 31 January", budget: 2200, used: 2105, status: "Ended", bookings: 133, agents: 76, extraMiles: 21050, growth: "Up 18% on December", counts: "Bookings only", category: "All categories", cap: "Unlimited" },
];

export const campaignStatuses: CampaignStatus[] = ["Live", "Scheduled", "Blocked", "Ended"];
export const campaignTypes = ["All types", "Double miles", "1.5× miles", "3× miles", "Bonus miles"];

export function getCampaign(id: string) {
  return campaigns.find((c) => c.id === id);
}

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
};

export const supplierCampaigns: SupplierCampaign[] = [
  {
    id: "c4",
    title: "Winter sun 2× — Hilton",
    vendor: "MSC Cruises",
    vendorSub: "Hotels · 1.0% commission",
    type: "Double miles",
    period: "1–24 December 2026",
    periodSub: "24 days",
    budgetOffered: "€6,000",
    budgetSub: "They pay for the extra miles",
    message: "“Push festive sailings”",
    basedOn: "Based on last December",
    expectedBookings: "~310",
    normalMiles: "~46,500",
    normalSub: "At 1.0% commission",
    extraMiles: "~46,500",
    extraSub: "Charged to MSC",
    budgetNeeded: "~€4,650",
    budgetNeededSub: "Their €6,000 covers it",
    published: "Published by Hilton on 2 November · blocked, no budget set",
    headline: "Hilton set no budget, so agents never see the 2×. Message them to set an amount or the campaign stays a draft.",
    blockedNote: "This one is blocked",
  },
];

export function getSupplierCampaign(id: string) {
  return supplierCampaigns.find((c) => c.id === id);
}

export const appliesToOptions = ["One vendor", "All vendors", "A category", "All agents"];
export const countsOptions = ["Bookings", "Course completions", "Referrals"];
export const vendorOptions = ["Emirates", "Hilton", "Accor", "MSC Cruises", "Qatar Airways"];
export const funderOptions = ["Emirates", "Hilton", "Accor", "MSC Cruises", "Qatar Airways", "Beverly"];
export const typeOptions = ["Double miles", "1.5× miles", "3× miles", "Bonus miles"];
