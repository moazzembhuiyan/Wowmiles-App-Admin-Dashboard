import type { ApiResponse } from "@/redux/api/baseApi";
import type { ApiAgent, ApiAgentDetail, ApiKyc, KycTab } from "@/redux/api/agenciesApi";
import type { Agency, AgencyBucket, AgencyStatus } from "./agency-types";
import type { Consultant, ConsultantBucket, ConsultantStatus, Tier } from "./consultant-types";

const METHOD: Record<string, { type: string; label: string }> = {
  iata: { type: "IATA number", label: "IATA" },
  vat: { type: "VAT number", label: "VAT" },
  chamber_of_commerce: { type: "Chamber of Commerce", label: "Chamber of Commerce" },
  business_licence: { type: "Trade licence", label: "Trade licence" },
};
const KYC_STATUS: Record<string, AgencyStatus> = {
  pending: "Needs review",
  needs_document: "Document unclear",
  approved: "Active",
  rejected: "Rejected",
};

const dateLong = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" });
const dateShort = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });
const monthYear = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" });

function since(iso: string): string {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  if (days < 1) return "Today";
  if (days === 1) return "1 day ago";
  if (days < 14) return `${days} days ago`;
  return dateShort.format(new Date(iso));
}

export function toAgency(k: ApiKyc): Agency {
  const m = METHOD[k.verification.method] ?? { type: k.verification.method, label: k.verification.method };
  const submitted = k.verification.submittedAt ?? k.createdAt;
  const url = k.verification.documentUrl ?? "";
  const file = decodeURIComponent(url.split("?")[0].split("/").pop() || "document");
  return {
    id: k.id ?? k._id ?? "",
    name: k.agencyName,
    legalName: k.agencyName,
    location: k.user?.country ?? "Not given",
    country: k.user?.country ?? "Not given",
    verificationRoute: `${m.label} · ${k.verification.documentNumber}`,
    routeType: m.type,
    routeNumber: k.verification.documentNumber,
    contactName: k.user?.name ?? "Unknown",
    contactEmail: k.user?.email ?? "",
    submitted: since(submitted),
    submittedOn: dateLong.format(new Date(submitted)),
    agents: k.agentCount ?? 0,
    userId: k.user?._id ?? k.user?.id,
    status:
      k.verification.status === "approved" && k.user?.status === "blocked"
        ? "Suspended"
        : (KYC_STATUS[k.verification.status] ?? "Needs review"),
    document: { title: `${m.type} uploaded`, file, size: "Link valid for 10 minutes", url: url || undefined },
    failedCheck: k.verification.status === "needs_document" ? "Name matches certificate" : undefined,
  };
}

export type AgencyTabCounts = Record<AgencyBucket, number>;

/** Tab to the `GET /kyc` `tab` value (`awaiting` = pending + needs_document). */
export const KYC_TAB: Record<AgencyBucket, KycTab> = { pending: "awaiting", active: "approved", rejected: "rejected" };

export function agencyList(res: ApiResponse<ApiKyc[]>) {
  const t = ((res.meta?.summary as { tabs?: Record<string, number> } | undefined)?.tabs ?? {}) as Record<string, number>;
  const counts: AgencyTabCounts = {
    pending: (t.pending ?? 0) + (t.needs_document ?? 0),
    active: t.approved ?? 0,
    rejected: t.rejected ?? 0,
  };
  return { agencies: res.data.map(toAgency), counts, total: t.all ?? res.data.length };
}

/* Consultants are the agents behind each agency. */

const TIER: Record<string, Tier> = { silver: "Silver", gold: "Gold", platinum: "Platinum" };
export const isTierKey = (v?: string) => !!v && v in TIER;

function agentStatus(a: Pick<ApiAgent, "status" | "agency">): ConsultantStatus {
  if (a.status === "blocked") return "Suspended";
  const k = a.agency?.kycStatus;
  if (k === "rejected") return "Rejected";
  if (k === "approved" || (!a.agency && a.status === "active")) return "Active";
  return "Awaiting verification";
}

function toConsultant(a: ApiAgent | ApiAgentDetail, miles: number, extra: Partial<Consultant>): Consultant {
  return {
    id: a.id,
    name: a.name,
    email: a.email,
    agency: a.agency?.name ?? "No agency",
    tier: TIER[a.tier?.key ?? "silver"] ?? "Silver",
    bookings: 0,
    miles,
    milesTone: miles < 0 ? "error" : "success",
    pendingBookings: 0,
    statusPoints: a.points,
    courses: 0,
    eventsAttended: 0,
    joined: monthYear.format(new Date(a.joinedAt)),
    verified: a.agency?.verifiedAt ? dateLong.format(new Date(a.agency.verifiedAt)) : "Not yet",
    wallet: "Individual",
    status: agentStatus(a),
    badges: [],
    ...extra,
  };
}

export type ConsultantTabCounts = Record<ConsultantBucket, number>;

export function consultantList(res: ApiResponse<ApiAgent[]>) {
  const b = ((res.meta?.summary as { buckets?: Record<string, number> } | undefined)?.buckets ?? {}) as Record<string, number>;
  const counts: ConsultantTabCounts = { pending: b.pending ?? 0, active: b.active ?? 0, rejected: b.rejected ?? 0 };
  return {
    consultants: res.data.map((a) =>
      toConsultant(a, a.miles.available, { bookings: a.bookings.total, pendingBookings: a.bookings.total - a.bookings.approved }),
    ),
    counts,
  };
}

export function consultantDetail(a: ApiAgentDetail, pendingBookings: number): Consultant {
  const total = Object.values(a.bookings.byStatus).reduce((s, n) => s + n, 0);
  return toConsultant(a, a.wallet?.available ?? 0, {
    bookings: total,
    pendingBookings,
    courses: a.coursesCompleted,
    eventsAttended: a.eventsAttended,
  });
}

/** 404 and 400 (bad id) mean the record does not exist. */
export const isNotFound = (error: unknown) => {
  const status = (error as { status?: unknown } | undefined)?.status;
  return status === 404 || status === 400;
};
