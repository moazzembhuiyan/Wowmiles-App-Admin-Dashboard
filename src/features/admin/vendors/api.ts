import { ApiError, api } from "@/lib/api";
import { pageInfo, type PageInfo, type PageParams } from "@/lib/paging";
import type { CategoryOption, RateVersion, Vendor, VendorCampaign, VendorDoc, VendorStatus } from "./types";

type ApiPartner = {
  id?: string;
  _id?: string;
  supplier?: string;
  name: string;
  serviceType?: string;
  serviceTypeLabel?: string;
  categories?: { name: string }[];
  earnPer1000Eur: number;
  pendingEarnPer1000Eur?: number | null;
  ratePct?: number;
  status: "draft" | "active" | "hidden";
  legalName?: string;
  registrationNumber?: string;
  country?: string;
  contact?: { website?: string };
  bookingUrl?: string;
  contractStartsAt?: string | null;
  createdAt?: string;
};

const STATUS: Record<string, VendorStatus> = { draft: "Under review", active: "Active", hidden: "Suspended" };
const TYPE: Record<string, string> = { airline: "Airline", cruise: "Cruise line", hotel: "Hotel", dmc: "Tour operator", other: "Other" };
const date = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" });
const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function toVendor(p: ApiPartner): Vendor {
  return {
    id: p.id ?? p._id ?? "",
    supplierId: p.supplier,
    name: p.name,
    type: p.serviceTypeLabel || TYPE[p.serviceType ?? "other"] || "Other",
    category: p.categories?.map((c) => c.name).join(", ") || "Uncategorised",
    rate: p.ratePct ?? p.earnPer1000Eur / 100,
    earnPer1000Eur: p.earnPer1000Eur,
    pendingRate: p.pendingEarnPer1000Eur != null ? p.pendingEarnPer1000Eur / 100 : null,
    status: STATUS[p.status] ?? "Under review",
    legalName: p.legalName || p.name,
    registrationNumber: p.registrationNumber || "Not given",
    country: p.country || "Not given",
    website: p.contact?.website || "Not given",
    bookingUrl: p.bookingUrl || "Not set",
    contractStart: p.contractStartsAt ? date.format(new Date(p.contractStartsAt)) : "Not set",
    appliedOn: p.createdAt ? date.format(new Date(p.createdAt)) : "",
  };
}

export type VendorSummary = { active: number; underReview: number; suspended: number; pendingRates: number; averageRatePct: number };

const STATUS_QUERY: Record<string, string> = { Active: "active", "Under review": "draft", Suspended: "hidden" };

export async function listVendors(
  paging: PageParams,
  tab?: string,
): Promise<{ vendors: Vendor[]; summary: VendorSummary; page: PageInfo }> {
  const status = tab ? STATUS_QUERY[tab] : undefined;
  const { data, meta } = await api<ApiPartner[]>("/admin/partners", { query: { ...paging, status } });
  const s = (meta?.summary ?? {}) as Partial<VendorSummary>;
  const summary: VendorSummary = {
    active: s.active ?? 0,
    underReview: s.underReview ?? 0,
    suspended: s.suspended ?? 0,
    pendingRates: s.pendingRates ?? 0,
    averageRatePct: s.averageRatePct ?? 0,
  };
  return { vendors: data.map(toVendor), summary, page: pageInfo(meta, paging, data.length) };
}

export async function getVendor(id: string): Promise<Vendor | null> {
  try {
    const { data } = await api<ApiPartner>(`/admin/partners/${encodeURIComponent(id)}`);
    return toVendor({ ...data, id });
  } catch (e) {
    if (e instanceof ApiError && (e.status === 404 || e.status === 400)) return null;
    throw e;
  }
}

export async function listVendorDocs(id: string): Promise<VendorDoc[]> {
  const { data } = await api<
    {
      id: string;
      type: string;
      name: string;
      url: string;
      status: VendorDoc["status"];
      expiryState: string;
      expiresAt: string | null;
      checkNote?: string;
    }[]
  >(`/admin/partners/${encodeURIComponent(id)}/documents`);
  return data.map((d) => ({
    id: d.id,
    name: d.name || d.type.replace(/_/g, " "),
    note:
      d.status === "rejected"
        ? `Rejected${d.checkNote ? `: ${d.checkNote}` : ""}`
        : d.expiryState === "expired"
          ? "Expired, ask for a current one"
          : d.expiresAt
            ? `Expires ${day.format(new Date(d.expiresAt))}`
            : d.status === "checked"
              ? "Checked"
              : "Waiting for a check",
    ok: d.status !== "rejected" && d.expiryState !== "expired",
    url: d.url,
    status: d.status,
  }));
}

async function safe<T>(call: () => Promise<T[]>): Promise<T[]> {
  try {
    return await call();
  } catch (e) {
    if (e instanceof ApiError) return [];
    throw e;
  }
}

/** Rate history and campaigns beside a vendor's terms. A list is empty when the role cannot read it. */
export async function vendorSidebar(v: Vendor): Promise<{ versions: RateVersion[]; campaigns: VendorCampaign[] }> {
  const [versions, campaigns] = await Promise.all([
    safe(async () => {
      const { data } = await api<{ version: number; ratePct?: number; earnPer1000Eur: number; effectiveFrom: string; status: string }[]>(
        `/admin/partners/${encodeURIComponent(v.id)}/terms`,
        { query: { limit: 5 } },
      );
      return data.map((t) => ({
        id: `Version ${t.version}`,
        note: `${cap(t.status)} from ${day.format(new Date(t.effectiveFrom))}`,
        amount: `${t.ratePct ?? t.earnPer1000Eur / 100}%`,
        status: t.status,
      }));
    }),
    safe(async () => {
      if (!v.supplierId) return [];
      const { data } = await api<{ title: string; status: string; multiplier: number; endsAt: string }[]>("/admin/campaigns", {
        query: { supplier: v.supplierId, limit: 5 },
      });
      return data.map((c) => ({
        name: c.title,
        state: cap(c.status),
        note: `${c.multiplier}x miles · ends ${day.format(new Date(c.endsAt))}`,
      }));
    }),
  ]);
  return { versions, campaigns };
}

export async function listCategories(): Promise<CategoryOption[]> {
  const { data } = await api<{ group: string; categories: { id: string; name: string }[] }[]>("/supplier-categories");
  return data.flatMap((g) => g.categories.map((c) => ({ id: c.id, name: c.name })));
}
