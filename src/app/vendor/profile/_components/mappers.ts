import type { ApiDestination, ApiDocument, ApiPartner, PartnerPatch } from "@/redux/api/vendor/partnerApi";
import { shortDate } from "../../_shared/action";
import type { CompanyProfile } from "./company";
import { COUNTRY_CODES, countryName } from "./countries";
import type { Destination } from "./destinations";
import { DOCUMENT_TYPE_CODES, NO_EXPIRY, type DocumentStatus, type VendorDocument } from "./documents";

/** Mapping from OLD profile/api.ts, applied to RTK Query data. */
export function toCompany(p: ApiPartner): CompanyProfile {
  const logoName = p.logo ? decodeURIComponent(p.logo.split("/").pop() ?? "logo") : "";
  return {
    legalName: p.legalName || p.name,
    tradingName: p.name,
    country: countryName(p.country ?? ""),
    category: (p.categories ?? []).map((c) => c.name).join(", "),
    description: p.about ?? "",
    contactName: p.primaryContact?.name ?? "",
    email: p.primaryContact?.email || p.contact?.email || "",
    phone: p.primaryContact?.phone || p.contact?.phone || "",
    supportEmail: p.supportEmail ?? "",
    bookingLink: p.bookingUrl ?? "",
    logo: { name: logoName, size: 0, url: p.logo || undefined },
  };
}

export function toPatch(form: CompanyProfile, current: ApiPartner): PartnerPatch {
  return {
    tradingName: form.tradingName.trim(),
    country: COUNTRY_CODES[form.country] ?? current.country,
    about: form.description.trim(),
    bookingUrl: form.bookingLink.trim(),
    supportEmail: form.supportEmail.trim(),
    primaryContact: { name: form.contactName.trim(), email: form.email.trim(), phone: form.phone.trim() },
    ...(form.logo.url && form.logo.url !== current.logo ? { logo: form.logo.url } : {}),
  };
}

export const toDestination = (d: ApiDestination): Destination => ({
  id: d.code,
  name: d.name || d.code,
  code: d.code,
  type: d.isHub ? "Hub" : "Destination",
  status: d.status === "paused" ? "Paused" : "Live",
});

const TYPE_LABEL = Object.fromEntries(Object.entries(DOCUMENT_TYPE_CODES).map(([label, code]) => [code, label]));

function documentStatus(d: ApiDocument): DocumentStatus {
  if (d.status === "rejected") return "Rejected";
  if (d.status === "pending") return "Pending";
  if (d.expiryState === "expired") return "Expired";
  return d.expiryState === "expiring" ? "Expiring" : "Valid";
}

export const toDocument = (d: ApiDocument): VendorDocument => ({
  id: d.id,
  type: TYPE_LABEL[d.type] ?? "Other",
  fileName: d.name,
  uploaded: shortDate(d.createdAt),
  expires: d.expiresAt ? shortDate(d.expiresAt) : NO_EXPIRY,
  checkedBy: d.checkedBy?.name ?? null,
  status: documentStatus(d),
  url: d.url,
});
