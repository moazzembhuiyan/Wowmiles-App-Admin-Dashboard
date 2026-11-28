import { ApiError, api } from "@/lib/api";
import { pageInfo, type PageInfo, type PageParams } from "@/lib/paging";
import { shortDate } from "@/features/vendor/action";
import type { ProviderRequest, RequestStatus } from "./data/requests";

type ApiRequest = {
  id: string;
  publicId: string;
  status: string;
  reward: { title: string };
  agent: { name: string; agencyName: string | null };
  miles: number;
  guestCount: number;
  preferredDate: string | null;
  respondBy: string | null;
  providerDeadline: string | null;
  createdAt: string;
  // detail only
  request?: {
    preferredDate: string | null;
    secondChoiceDate: string | null;
    guests: { name: string }[];
    pickup: string;
    notes: string;
  } | null;
  agreed?: {
    included: string[];
    notIncluded: string[];
    cancellationPolicy: { freeCancelHours: number; text: string } | null;
    settleMinor: number | null;
  };
  changeRequest?: { status: string } | null;
  dispute?: { status: string; reasonCode: string; details: string } | null;
};

const dayTime = (iso: string | null) =>
  iso
    ? {
        day: new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }),
        time: `${new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" })} UTC`,
      }
    : { day: "", time: "" };

function statusOf(r: ApiRequest, disputed: boolean): RequestStatus | null {
  if (disputed || r.dispute?.status === "open") return "Disputed";
  if (r.status === "awaiting_provider") return "Awaiting you";
  if (r.status === "confirmed") return "Upcoming";
  if (r.status === "fulfilled" || r.status === "used") return "Issued";
  return null;
}

function toRequest(r: ApiRequest, status: RequestStatus): ProviderRequest {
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

export async function listRequests(paging: PageParams): Promise<{ rows: ProviderRequest[]; page: PageInfo }> {
  const [all, disputed] = await Promise.all([
    api<ApiRequest[]>("/provider/redemptions", { query: { ...paging } }),
    api<ApiRequest[]>("/provider/redemptions", { query: { tab: "disputed", limit: 100 } }),
  ]);
  const disputedIds = new Set(disputed.data.map((r) => r.id));
  const rows: ProviderRequest[] = [];
  const seen = new Set<string>();
  // Disputed requests need an answer first, so they lead page 1 whatever page they would fall on.
  for (const r of [...(paging.page === 1 ? disputed.data : []), ...all.data]) {
    if (seen.has(r.id)) continue;
    seen.add(r.id);
    const status = statusOf(r, disputedIds.has(r.id));
    if (status) rows.push(toRequest(r, status));
  }
  return { rows, page: pageInfo(all.meta, paging, all.data.length) };
}

export async function getRequest(id: string): Promise<ProviderRequest | null> {
  try {
    const { data } = await api<ApiRequest>(`/provider/redemptions/${id}`);
    const status = statusOf(data, false);
    return status ? toRequest(data, status) : null;
  } catch (e) {
    if (e instanceof ApiError && (e.status === 404 || e.status === 400)) return null;
    throw e;
  }
}

/** Estimated amount due in the current open settlement month, in euros. */
export async function nextSettlementDue(): Promise<number | null> {
  const { data } = await api<{ next: { estimatedDueMinor: number } | null }>("/provider/settlements");
  return data.next ? data.next.estimatedDueMinor / 100 : null;
}
