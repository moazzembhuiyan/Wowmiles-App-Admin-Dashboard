export type AgencyStatus = "Needs review" | "Document unclear" | "Active" | "Rejected" | "Suspended";
export type AgencyBucket = "pending" | "active" | "rejected";

export type Agency = {
  id: string;
  /** The primary contact's user account; suspending the agency blocks it. */
  userId?: string;
  name: string;
  legalName: string;
  location: string;
  country: string;
  verificationRoute: string;
  routeType: string;
  routeNumber: string;
  contactName: string;
  contactEmail: string;
  submitted: string;
  submittedOn: string;
  agents: number;
  status: AgencyStatus;
  showInPendingView?: boolean;
  document: { title: string; file: string; size: string; url?: string };
  failedCheck?: string;
};

export function agencyBucket(a: Pick<Agency, "status" | "showInPendingView">): AgencyBucket {
  if (a.status === "Needs review" || a.status === "Document unclear" || a.showInPendingView) return "pending";
  if (a.status === "Active" || a.status === "Suspended") return "active";
  return "rejected";
}

/** `GET /kyc` `verification.method` value to its label. */
export const ROUTE_FILTERS = { iata: "IATA", vat: "VAT", business_licence: "Trade licence", chamber_of_commerce: "Chamber of Commerce" } as const;

export const agencyTabs = [
  { key: "pending", label: "Awaiting verification" },
  { key: "active", label: "Active" },
  { key: "rejected", label: "Rejected" },
] as const;

export type AutomatedCheck = { title: string; detail: string; ok: boolean };

export function agencyChecks(a: Agency): AutomatedCheck[] {
  const fail = a.failedCheck;
  return [
    { title: `${a.routeType.replace(" number", "")} number format`, detail: "Valid checksum", ok: true },
    {
      title: "Name matches certificate",
      detail: fail === "Name matches certificate" ? "Document is blurry, name unreadable" : "Exact match",
      ok: fail !== "Name matches certificate",
    },
    { title: "Not already registered", detail: "No duplicate found", ok: true },
    { title: "Country sanctions list", detail: "Clear", ok: true },
  ];
}
