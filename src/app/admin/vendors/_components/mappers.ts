import type {
  ApiPartner,
  ApiPartnerDocument,
  ApiPartnerStatus,
  ApiPartnerTerms,
  ApiSupplierCampaign,
  ApiSupplierCategoryGroup,
  PartnerSummary,
} from "@/redux/api/vendorsApi";
import { parseApiError } from "@/utils/customMessage";
import type { CategoryOption, RateVersion, Vendor, VendorCampaign, VendorDoc, VendorStatus } from "./types";

export type VendorSummary = PartnerSummary;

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

/** Tab label to the backend `status` filter. */
export const STATUS_QUERY: Record<string, ApiPartnerStatus> = { Active: "active", "Under review": "draft", Suspended: "hidden" };

export function toSummary(meta: Record<string, unknown> | undefined): VendorSummary {
  const s = (meta?.summary ?? {}) as Partial<VendorSummary>;
  return {
    active: s.active ?? 0,
    underReview: s.underReview ?? 0,
    suspended: s.suspended ?? 0,
    pendingRates: s.pendingRates ?? 0,
    averageRatePct: s.averageRatePct ?? 0,
  };
}

export const toVendorDoc = (d: ApiPartnerDocument): VendorDoc => ({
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
});

export const toRateVersion = (t: ApiPartnerTerms): RateVersion => ({
  id: `Version ${t.version}`,
  note: `${cap(t.status)} from ${day.format(new Date(t.effectiveFrom))}`,
  amount: `${t.ratePct ?? t.earnPer1000Eur / 100}%`,
  status: t.status,
});

export const toVendorCampaign = (c: ApiSupplierCampaign): VendorCampaign => ({
  name: c.title,
  state: cap(c.status),
  note: `${c.multiplier}x miles · ends ${day.format(new Date(c.endsAt))}`,
});

export const toCategories = (groups: ApiSupplierCategoryGroup[] = []): CategoryOption[] =>
  groups.flatMap((g) => g.categories.map((c) => ({ id: c.id, name: c.name })));

const MESSAGES: Record<string, string> = {
  RATE_OVERRIDE_PENDING: "A scheduled rate change already exists. Cancel it first.",
  INVALID_DOCUMENT_STATE: "This document was already checked.",
  ADMIN_READ_ONLY: "Your role has read-only access.",
  ADMIN_PERMISSION_DENIED: "Your role cannot do this.",
  HTTP_404: "This item no longer exists.",
  HTTP_409: "This was changed by someone else. Refresh and try again.",
};

/** Same readable messages the server actions returned; `extra` overrides per call. */
export function vendorError(err: unknown, extra: Record<string, string> = {}) {
  const p = parseApiError(err);
  return extra[p.code] ?? MESSAGES[p.code] ?? p.message;
}
