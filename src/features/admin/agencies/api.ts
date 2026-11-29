import { ApiError, api } from "@/lib/api";
import { pageInfo, type PageInfo, type PageParams } from "@/lib/paging";
import { ROUTE_FILTERS, type Agency, type AgencyStatus } from "./agency-types";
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

type ApiKyc = {
  id?: string;
  _id?: string;
  user: { _id?: string; id?: string; name: string; email: string | null; country?: string | null; status?: string | null } | null;
  agencyName: string;
  verification: {
    method: string;
    documentNumber: string;
    status: string;
    submittedAt?: string;
    documentUrl?: string;
  };
  agentCount: number;
  createdAt: string;
};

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
    status: k.verification.status === "approved" && k.user?.status === "blocked" ? "Suspended" : (KYC_STATUS[k.verification.status] ?? "Needs review"),
    document: { title: `${m.type} uploaded`, file, size: "Link valid for 10 minutes", url: url || undefined },
    failedCheck: k.verification.status === "needs_document" ? "Name matches certificate" : undefined,
  };
}

export type AgencyTabCounts = { pending: number; active: number; rejected: number };

/** Tab to the `GET /kyc` `tab` value (`awaiting` = pending + needs_document). */
const KYC_TAB: Record<keyof AgencyTabCounts, string> = { pending: "awaiting", active: "approved", rejected: "rejected" };

export async function listAgencies(
  paging: PageParams,
  tab: keyof AgencyTabCounts,
  route?: string,
): Promise<{ agencies: Agency[]; counts: AgencyTabCounts; total: number; page: PageInfo }> {
  const { data, meta } = await api<ApiKyc[]>("/kyc", {
    query: { ...paging, role: "agent", tab: KYC_TAB[tab], ...(route && route in ROUTE_FILTERS ? { "verification.method": route } : {}) },
  });
  const t = ((meta?.summary as { tabs?: Record<string, number> } | undefined)?.tabs ?? {}) as Record<string, number>;
  return {
    agencies: data.map(toAgency),
    counts: { pending: (t.pending ?? 0) + (t.needs_document ?? 0), active: t.approved ?? 0, rejected: t.rejected ?? 0 },
    total: t.all ?? data.length,
    page: pageInfo(meta, paging, data.length),
  };
}

export async function getAgency(id: string): Promise<Agency | null> {
  try {
    const { data } = await api<ApiKyc>(`/kyc/${encodeURIComponent(id)}`);
    return toAgency({ ...data, id });
  } catch (e) {
    if (e instanceof ApiError && (e.status === 404 || e.status === 400)) return null;
    throw e;
  }
}

/* Consultants are the agents behind each agency. */

type ApiAgent = {
  id: string;
  name: string;
  email: string;
  status: "active" | "blocked" | "pending";
  agency: { name: string; kycStatus: string; verifiedAt?: string | null } | null;
  tier: { key: string; name: string } | null;
  points: number;
  bookings: { approved: number; total: number };
  miles: { available: number };
  joinedAt: string;
};

type ApiAgentDetail = Omit<ApiAgent, "bookings" | "miles"> & {
  bookings: { byStatus: Record<string, number> };
  wallet: { available: number } | null;
  eventsAttended: number;
  coursesCompleted: number;
};

const TIER: Record<string, Tier> = { silver: "Silver", gold: "Gold", platinum: "Platinum" };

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

export async function listConsultants(
  paging: PageParams,
  bucket: ConsultantBucket,
  tier?: string,
): Promise<{ consultants: Consultant[]; counts: ConsultantTabCounts; page: PageInfo }> {
  const { data, meta } = await api<ApiAgent[]>("/admin/agents", {
    query: { ...paging, bucket, ...(tier && tier in TIER ? { tier } : {}) },
  });
  const b = ((meta?.summary as { buckets?: Record<string, number> } | undefined)?.buckets ?? {}) as Record<string, number>;
  return {
    consultants: data.map((a) =>
      toConsultant(a, a.miles.available, { bookings: a.bookings.total, pendingBookings: a.bookings.total - a.bookings.approved }),
    ),
    counts: { pending: b.pending ?? 0, active: b.active ?? 0, rejected: b.rejected ?? 0 },
    page: pageInfo(meta, paging, data.length),
  };
}

export async function getConsultant(id: string): Promise<Consultant | null> {
  try {
    const [{ data: a }, impact] = await Promise.all([
      api<ApiAgentDetail>(`/admin/agents/${encodeURIComponent(id)}`),
      api<{ pendingBookings: number }>(`/admin/agents/${encodeURIComponent(id)}/suspend-impact`),
    ]);
    const total = Object.values(a.bookings.byStatus).reduce((s, n) => s + n, 0);
    return toConsultant(a, a.wallet?.available ?? 0, {
      bookings: total,
      pendingBookings: impact.data.pendingBookings,
      courses: a.coursesCompleted,
      eventsAttended: a.eventsAttended,
    });
  } catch (e) {
    if (e instanceof ApiError && (e.status === 404 || e.status === 400)) return null;
    throw e;
  }
}
