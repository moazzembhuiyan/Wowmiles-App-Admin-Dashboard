import type { ProviderRedemption } from "@/redux/api/provider/requestsApi";
import { shortDate } from "@/app/provider/_components/action";
import type { ProviderRequest, RequestStatus } from "./data/requests";

const dayTime = (iso: string | null) =>
  iso
    ? {
        day: new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }),
        time: `${new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" })} UTC`,
      }
    : { day: "", time: "" };

export function statusOf(r: ProviderRedemption, disputed: boolean): RequestStatus | null {
  if (disputed || r.dispute?.status === "open") return "Disputed";
  if (r.status === "awaiting_provider") return "Awaiting you";
  if (r.status === "confirmed") return "Upcoming";
  if (r.status === "fulfilled" || r.status === "used") return "Issued";
  return null;
}

export function toRequest(r: ProviderRedemption, status: RequestStatus): ProviderRequest {
  const redeemedAt = new Date(r.createdAt);
  const names = r.request?.guests.map((g) => g.name) ?? [];
  const policy = r.agreed?.cancellationPolicy;
  const due = dayTime(r.respondBy ?? r.providerDeadline);
  const outcome =
    status === "Awaiting you"
      ? `${due.day}, ${due.time}`
      : status === "Upcoming"
        ? "Confirmed"
        : status === "Issued"
          ? "Attended"
          : r.dispute?.details || "Dispute open";
  const preferred = r.request?.preferredDate ?? r.preferredDate;
  return {
    id: r.id,
    publicId: r.publicId,
    redeemed: `Redeemed ${redeemedAt.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" })}`,
    agent: r.agent.name,
    agency: r.agent.agencyName ?? "Independent agent",
    experience: r.reward.title,
    guests: names,
    guestCount: r.guestCount || names.length,
    respondBy: outcome,
    respondByDay: due.day,
    respondByTime: due.time,
    status,
    ageDays: Math.max(0, Math.floor((Date.now() - redeemedAt.getTime()) / 86_400_000)),
    date: preferred ? shortDate(preferred) : "Not specified",
    secondChoice: r.request?.secondChoiceDate ? shortDate(r.request.secondChoiceDate) : undefined,
    pickup: r.request?.pickup || "Not specified",
    notes: r.request?.notes || undefined,
    included: r.agreed?.included.join(", ") || "Not set",
    notIncluded: r.agreed?.notIncluded.join(", ") || "Not set",
    cancellation: policy ? policy.text || (policy.freeCancelHours ? `${policy.freeCancelHours} hours` : "Not set") : "Not set",
    miles: r.miles,
    rate: (r.agreed?.settleMinor ?? 0) / 100,
    changeOpen: r.changeRequest?.status === "open",
  };
}

/** Disputed requests need an answer first, so they lead page 1 whatever page they would fall on. */
export function mergeRequests(all: ProviderRedemption[], disputed: ProviderRedemption[], page: number): ProviderRequest[] {
  const disputedIds = new Set(disputed.map((r) => r.id));
  const rows: ProviderRequest[] = [];
  const seen = new Set<string>();
  for (const r of [...(page === 1 ? disputed : []), ...all]) {
    if (seen.has(r.id)) continue;
    seen.add(r.id);
    const status = statusOf(r, disputedIds.has(r.id));
    if (status) rows.push(toRequest(r, status));
  }
  return rows;
}
