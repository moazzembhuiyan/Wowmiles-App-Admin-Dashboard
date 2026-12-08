import type { ProviderAvailability, ProviderReward, ProviderRewardBody } from "@/redux/api/provider/listingsApi";
import type { Availability, BlockedDate } from "./data/availability";
import { formatDuration, type Category, type Listing, type ListingDraft, type ListingStatus } from "./data/listings";

const CATEGORY_LABEL: Record<string, Category> = { experiences: "Experience", travel: "Travel", merch: "Merch" };
export const CATEGORY_VALUE: Record<Category, string> = { Experience: "experiences", Travel: "travel", Merch: "merch" };

export const listSplit = (text: string) =>
  text
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

function statusOf(raw: string): ListingStatus {
  if (raw === "published") return "Live";
  if (raw === "paused") return "Paused";
  return "In review";
}

export function toListing(r: ProviderReward): Listing {
  const instant = r.fulfilment !== "provider_confirm";
  return {
    id: r.id,
    publicId: r.publicId,
    title: r.title,
    category: CATEGORY_LABEL[r.category] ?? "Experience",
    location: r.location,
    place: r.location.split(",")[0].trim() || "Location not set",
    duration: formatDuration(r.durationMinutes),
    description: r.description,
    miles: r.milesPrice,
    proposedMiles: r.proposedMilesPrice,
    settleEuro: r.settleMinor / 100,
    confirmation: instant ? "Instant voucher" : "You confirm",
    confirmationWindow: instant ? "Instant" : "Within the response window",
    status: statusOf(r.status),
    rawStatus: r.status,
    editable: r.status === "draft" || r.status === "rejected",
    reviewNote: r.reviewNote,
    included: r.included.join(", "),
    notIncluded: r.notIncluded.join(", "),
    cancellationHours: r.cancellationPolicy.freeCancelHours,
    requiredInfo: r.requiredInfo,
    canPause: r.canPause,
    canResume: r.canResume,
  };
}

/** Request body for create and update. Never contains prices other than the suggestion. */
export function toRewardBody(draft: ListingDraft, durationMinutes: number | null): ProviderRewardBody {
  return {
    title: draft.title.trim(),
    category: CATEGORY_VALUE[draft.category],
    description: draft.description.trim(),
    location: draft.location.trim(),
    durationMinutes,
    included: listSplit(draft.included),
    notIncluded: listSplit(draft.notIncluded),
    cancellationPolicy: { freeCancelHours: draft.cancellationHours, text: "" },
    requiredInfo: draft.requiredInfo,
    proposedMilesPrice: draft.proposedMiles,
  };
}

const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
const nextDay = (iso: string) => new Date(new Date(`${iso}T00:00:00Z`).getTime() + 86_400_000).toISOString().slice(0, 10);

/** Consecutive blocked dates with the same reason become one range. */
function toRanges(dates: { date: string; reason: string }[]): BlockedDate[] {
  const sorted = [...dates].sort((a, b) => a.date.localeCompare(b.date));
  const out: BlockedDate[] = [];
  for (const d of sorted) {
    const last = out[out.length - 1];
    if (last && last.reason === (d.reason ?? "") && nextDay(last.to) === d.date) last.to = d.date;
    else out.push({ id: `b-${d.date}`, from: d.date, to: d.date, reason: d.reason ?? "" });
  }
  return out;
}

export function toAvailability(data: ProviderAvailability): Availability {
  return {
    days: DAYS.map((d, i) => (data.weekly.find((w) => w.day === d)?.open ? i : -1)).filter((i) => i >= 0),
    places: data.capacityPerDay,
    noticeHours: data.noticeHours,
    timezone: data.timezone,
    maxAdvanceDays: data.maxAdvanceDays,
    blocked: toRanges(data.blockedDates),
  };
}

/** Body for PUT /provider/availability: ranges are expanded to single dates. */
export function toAvailabilityBody(a: Availability): ProviderAvailability {
  const blockedDates: { date: string; reason: string }[] = [];
  for (const b of a.blocked) {
    for (let d = b.from; d <= b.to && blockedDates.length < 366; d = nextDay(d)) blockedDates.push({ date: d, reason: b.reason });
  }
  const seen = new Set<string>();
  return {
    timezone: a.timezone,
    weekly: DAYS.map((day, i) => ({ day, open: a.days.includes(i) })),
    capacityPerDay: a.places,
    noticeHours: a.noticeHours,
    maxAdvanceDays: a.maxAdvanceDays,
    blockedDates: blockedDates.filter((b) => (seen.has(b.date) ? false : seen.add(b.date))),
  };
}
