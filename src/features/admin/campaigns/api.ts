import { ApiError, api } from "@/lib/api";
import { pageInfo, type PageInfo, type PageParams } from "@/lib/paging";
import type { Campaign, CampaignStatus, CampaignTab, SupplierCampaign } from "./types";

type ApiCampaign = {
  id: string;
  publicId: string;
  title: string;
  description: string;
  multiplier: number;
  categories: string[];
  services?: { id: string; name: string }[];
  startsAt: string;
  endsAt: string;
  status: "draft" | "submitted" | "approved" | "active" | "paused" | "ended" | "rejected";
  origin?: "supplier" | "admin";
  budgetEurMinor: number | null;
  spentEurMinor: number;
  remainingEurMinor: number | null;
  usedPct: number | null;
  bonusMilesIssued: number;
  pausedBy?: string | null;
  supplier?: { id: string; name: string };
  partner?: { id: string; name: string } | null;
  stats?: {
    reservations: { approved: number };
    forecast: { projectedExhaustionAt: string | null };
    comparison: { changePct: number | null };
    topAgencies: unknown[];
  };
};

const day = (iso: string, withYear = false) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", ...(withYear ? { year: "numeric" } : {}), timeZone: "UTC" });
const short = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const eurMajor = (minor: number) => Math.round(minor / 100);
const eur = (minor: number) => `€${eurMajor(minor).toLocaleString("en")}`;

const typeLabel = (m: number) => (m === 2 ? "Double miles" : `${m}× miles`);
const vendorName = (c: ApiCampaign) => c.partner?.name ?? c.supplier?.name ?? "Supplier";

function status(c: ApiCampaign): CampaignStatus {
  if (c.status === "active") return "Live";
  if (c.status === "approved") return "Scheduled";
  if (c.status === "ended" || c.status === "rejected") return "Ended";
  return "Blocked";
}

function daysNote(c: ApiCampaign, s: CampaignStatus): string {
  const days = (iso: string) => Math.max(0, Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000));
  if (s === "Live") return `${days(c.endsAt)} days remaining`;
  if (s === "Scheduled") return `Starts in ${days(c.startsAt)} days`;
  if (s === "Ended") return `Ended ${day(c.endsAt)}`;
  if (c.status === "paused") return "Paused";
  return c.budgetEurMinor === null ? "Blocked, no budget set" : "Waiting for review";
}

function toCampaign(c: ApiCampaign): Campaign {
  const s = status(c);
  const forecastAt = c.stats?.forecast.projectedExhaustionAt;
  const change = c.stats?.comparison.changePct;
  return {
    id: c.id,
    name: c.title,
    publisher: c.origin === "admin" ? "Beverly" : vendorName(c),
    type: typeLabel(c.multiplier),
    appliesTo: c.services?.length ? c.services.map((x) => x.name).join(", ") : `${vendorName(c)} · all bookings`,
    period: `${short(c.startsAt)} – ${short(c.endsAt)}`,
    periodLong: `${day(c.startsAt, true)} – ${day(c.endsAt, true)}`,
    daysNote: daysNote(c, s),
    budget: c.budgetEurMinor === null ? null : eurMajor(c.budgetEurMinor),
    used: eurMajor(c.spentEurMinor),
    status: s,
    canEnd: c.status === "approved" || c.status === "active" || c.status === "paused",
    bookings: c.stats?.reservations.approved ?? 0,
    agents: c.stats?.topAgencies.length ?? 0,
    extraMiles: c.bonusMilesIssued,
    growth: change == null ? "No baseline yet" : `${change >= 0 ? "Up" : "Down"} ${Math.abs(change)}% on the week before`,
    counts: "Bookings only",
    category: c.categories.length ? `${c.categories.length} categories` : "All categories",
    cap: "Unlimited",
    forecast: forecastAt ? `At the current rate this runs out around ${day(forecastAt)}, before the campaign ends.` : undefined,
  };
}

export type CampaignTabCounts = Record<CampaignTab, number>;
const MULTIPLIERS: Record<string, number> = { "Double miles": 2, "1.5× miles": 1.5, "3× miles": 3 };

export async function listCampaigns(
  paging: PageParams,
  tab: CampaignTab,
  type?: string,
): Promise<{ campaigns: Campaign[]; counts: CampaignTabCounts; page: PageInfo }> {
  const { data, meta } = await api<ApiCampaign[]>("/admin/campaigns", {
    query: { ...paging, tab, multiplier: type ? MULTIPLIERS[type] : undefined },
  });
  const c = (meta?.counts ?? {}) as Record<string, number>;
  return {
    campaigns: data.map(toCampaign),
    counts: {
      live: c.active ?? 0,
      scheduled: c.approved ?? 0,
      blocked: (c.draft ?? 0) + (c.submitted ?? 0) + (c.paused ?? 0),
      ended: (c.ended ?? 0) + (c.rejected ?? 0),
    },
    page: pageInfo(meta, paging, data.length),
  };
}

async function fetchCampaign(id: string): Promise<ApiCampaign | null> {
  try {
    return (await api<ApiCampaign>(`/admin/campaigns/${id}`)).data;
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

export async function getCampaign(id: string): Promise<Campaign | null> {
  const c = await fetchCampaign(id);
  return c ? toCampaign(c) : null;
}

/** The supplier view of a campaign that cannot run yet (no budget, paused or waiting for review). */
export async function getSupplierCampaign(id: string): Promise<SupplierCampaign | null> {
  const c = await fetchCampaign(id);
  if (!c) return null;
  const vendor = vendorName(c);
  const days = Math.max(1, Math.round((new Date(c.endsAt).getTime() - new Date(c.startsAt).getTime()) / 86400000));
  const noBudget = c.budgetEurMinor === null;
  return {
    id: c.id,
    title: `${c.title} — ${vendor}`,
    vendor,
    vendorSub: c.origin === "admin" ? "Run by Beverly" : "Supplier campaign",
    type: typeLabel(c.multiplier),
    period: `${day(c.startsAt, true)} – ${day(c.endsAt, true)}`,
    periodSub: `${days} days`,
    budgetOffered: noBudget ? "None set" : eur(c.budgetEurMinor!),
    budgetSub: noBudget ? "No budget yet" : "They pay for the extra miles",
    message: c.description ? `“${c.description}”` : "No message",
    basedOn: "Estimates need live booking data",
    expectedBookings: "n/a",
    normalMiles: "n/a",
    normalSub: "Not calculated",
    extraMiles: c.bonusMilesIssued ? c.bonusMilesIssued.toLocaleString("en") : "n/a",
    extraSub: `Charged to ${vendor}`,
    budgetNeeded: "n/a",
    budgetNeededSub: "Not calculated",
    published: `${c.status === "paused" ? "Paused" : `Published by ${vendor}`}${noBudget ? " · blocked, no budget set" : ""}`,
    headline: noBudget
      ? `${vendor} set no budget, so agents never see the ${typeLabel(c.multiplier)}. Message them to set an amount.`
      : c.status === "paused"
        ? `${c.pausedBy === "admin" ? "You paused" : `${vendor} paused`} this campaign.`
        : "This campaign is waiting for review.",
    blockedNote: noBudget ? "This one is blocked" : c.status === "paused" ? "This one is paused" : "Waiting for review",
    paused: c.status === "paused",
  };
}

export type VendorOption = { id: string; name: string };

/** Suppliers an admin can run a campaign for (their user ids). */
export async function listVendorOptions(): Promise<VendorOption[]> {
  const { data } = await api<{ name: string; supplier: string | { id?: string; _id?: string } }[]>("/admin/partners", {
    query: { limit: 100 },
  });
  return data.map((p) => ({
    id: typeof p.supplier === "string" ? p.supplier : (p.supplier.id ?? p.supplier._id ?? ""),
    name: p.name,
  }));
}
