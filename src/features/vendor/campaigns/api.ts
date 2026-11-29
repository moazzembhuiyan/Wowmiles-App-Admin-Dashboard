import { ApiError, api } from "@/lib/api";
import { shortDate } from "@/features/vendor/action";
import type { Campaign, CampaignStatus, Results } from "./data/campaigns";
import type { EventInfo } from "./data/events";

type ApiCampaign = {
  id: string;
  title: string;
  multiplier: number;
  services?: { id: string; name: string; code: string }[];
  startsAt: string;
  endsAt: string;
  status: "draft" | "submitted" | "approved" | "active" | "paused" | "ended" | "rejected";
  budgetEurMinor: number | null;
  spentEurMinor: number;
  endedReason: string | null;
  pausedBy: "supplier" | "admin" | null;
  reviewNote?: string;
  launchedAt?: string | null;
  stats?: ApiStats;
};

type ApiStats = {
  reservations: { submitted: number; approved: number; awaiting: number; rejected: number };
  bonusMilesIssued: number;
  costPerReservationEurMinor: number | null;
  comparison: { baselineReservations: number; campaignReservations: number };
  topAgencies: { agencyName: string; reservations: number; bonusMilesIssued: number }[];
  forecast: { projectedExhaustionAt: string | null };
};

function statusOf(c: ApiCampaign): CampaignStatus {
  switch (c.status) {
    case "active":
      return "Running";
    case "approved":
      return "Scheduled";
    case "paused":
      return "Paused";
    case "submitted":
      return "In review";
    case "rejected":
      return "Rejected";
    case "ended":
      return c.endedReason === "budget_exhausted" ? "Budget spent" : "Ended";
    default:
      return c.budgetEurMinor === null ? "Needs a budget" : "Draft";
  }
}

function timingOf(c: ApiCampaign, status: CampaignStatus): string {
  if (status === "Scheduled") return `Starts ${shortDate(c.startsAt)}`;
  if (status === "Running" || status === "Paused") return `Ends ${shortDate(c.endsAt)}`;
  if (status === "Ended" || status === "Budget spent") return `Ended ${shortDate(c.endsAt)}`;
  return status;
}

function resultsOf(stats: ApiStats | undefined): Results | undefined {
  if (!stats || stats.reservations.submitted === 0) return undefined;
  return {
    reservations: [stats.comparison.campaignReservations, stats.comparison.baselineReservations],
    awaiting: stats.reservations.awaiting,
    bonusMiles: stats.bonusMilesIssued,
    costPerReservation: stats.costPerReservationEurMinor === null ? null : stats.costPerReservationEurMinor / 100,
    topAgencies: stats.topAgencies.map((a) => ({ name: a.agencyName, reservations: a.reservations, bonusMiles: a.bonusMilesIssued })),
    exhaustsEarly: stats.forecast.projectedExhaustionAt !== null,
  };
}

export function toCampaign(c: ApiCampaign): Campaign {
  const status = statusOf(c);
  const services = c.services ?? [];
  const appliesTo =
    services.length === 0 ? "All live services" : services.length <= 2 ? services.map((s) => s.name).join(", ") : `${services[0].name} +${services.length - 1} more`;
  return {
    id: c.id,
    name: c.title,
    timing: timingOf(c, status),
    period: `${shortDate(c.startsAt)} – ${shortDate(c.endsAt)}`,
    appliesTo,
    services: services.length,
    multiplier: `${c.multiplier}×`,
    budget: c.budgetEurMinor === null ? null : c.budgetEurMinor / 100,
    spent: c.spentEurMinor / 100,
    status,
    pausedByAdmin: c.pausedBy === "admin",
    reviewNote: c.reviewNote ?? "",
    startsOn: c.startsAt.slice(0, 10),
    endsOn: c.endsAt.slice(0, 10),
    multiplierValue: c.multiplier,
    serviceIds: services.map((s) => s.id),
    results: resultsOf(c.stats),
  };
}

export async function listCampaigns(): Promise<Campaign[]> {
  const { data } = await api<ApiCampaign[]>("/campaigns/mine", { query: { limit: 100 } });
  return data.map(toCampaign);
}

export async function getCampaign(id: string): Promise<Campaign | null> {
  try {
    const { data } = await api<ApiCampaign>(`/campaigns/${id}`);
    return toCampaign(data);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

/** Live services a campaign can be limited to. */
export async function listLiveServices(): Promise<{ id: string; name: string }[]> {
  const { data } = await api<{ id: string; name: string }[]>("/supplier/services", { query: { tab: "live", limit: 100 } });
  return data.map((s) => ({ id: s.id, name: s.name }));
}

type ApiEvent = {
  id: string;
  title: string;
  venue: string;
  startsAt: string;
  endsAt: string;
  status: string;
  award: { mode: "fixed" | "range"; fixedMiles: number | null; minMiles: number | null; maxMiles: number | null; stepMiles: number | null };
  budgetEurMinor?: number | null;
  remainingMiles?: number | null;
  awardedMiles?: number;
  awardedCount?: number;
};

const range = (a: string, b: string) => `${shortDate(a)} – ${shortDate(b)}`;

export function toEvent(e: ApiEvent): EventInfo {
  const presets =
    e.award.mode === "range"
      ? Array.from({ length: Math.floor(((e.award.maxMiles ?? 0) - (e.award.minMiles ?? 0)) / (e.award.stepMiles || 1)) + 1 }, (_, i) => (e.award.minMiles ?? 0) + i * (e.award.stepMiles || 1))
      : [e.award.fixedMiles ?? 0];
  return {
    id: e.id,
    name: e.title,
    venue: e.venue,
    runs: range(e.startsAt, e.endsAt),
    endsOn: shortDate(e.endsAt),
    budget: e.budgetEurMinor == null ? null : e.budgetEurMinor / 100,
    remainingMiles: e.remainingMiles ?? null,
    checkedIn: e.awardedCount ?? 0,
    milesAwarded: e.awardedMiles ?? 0,
    presets,
    fixed: e.award.mode === "fixed",
  };
}

/** Published events the supplier organises, newest first. */
export async function listCheckInEvents(): Promise<EventInfo[]> {
  const { data } = await api<ApiEvent[]>("/events/mine", { query: { status: "published", limit: 20 } });
  return data.map(toEvent);
}

export async function getCheckInEvent(id: string): Promise<EventInfo | null> {
  try {
    const { data } = await api<ApiEvent>(`/events/${id}`);
    return data.status === "published" ? toEvent(data) : null;
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}
