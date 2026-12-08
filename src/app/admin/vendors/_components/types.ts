export type VendorStatus = "Active" | "Under review" | "Suspended";

export type Vendor = {
  id: string;
  name: string;
  type: string;
  category: string;
  /** Commission rate, percent. */
  rate: number;
  earnPer1000Eur: number;
  pendingRate: number | null;
  status: VendorStatus;
  legalName: string;
  registrationNumber: string;
  country: string;
  website: string;
  bookingUrl: string;
  contractStart: string;
  appliedOn: string;
  supplierId?: string;
};

export type VendorDoc = {
  id: string;
  name: string;
  note: string;
  ok: boolean;
  url: string;
  status: "pending" | "checked" | "rejected";
};

export type RateVersion = { id: string; note: string; amount: string; status: string };
export type VendorCampaign = { name: string; state: string; note: string };

export const VENDOR_FILTERS = ["All", "Active", "Under review", "Suspended"] as const;

export const pct = (n: number) => `${n}%`;

export type CategoryOption = { id: string; name: string };
export const SERVICE_TYPES = [
  { value: "airline", label: "Airline" },
  { value: "cruise", label: "Cruise line" },
  { value: "hotel", label: "Hotel" },
  { value: "dmc", label: "Tour operator" },
  { value: "other", label: "Other" },
] as const;

/** Highest commission rate (percent) the admin portal accepts for a vendor. */
export const MAX_RATE_PCT = 10;

/** Error text for a rate field, or "" when the rate is acceptable. Rates move in steps of 0.01%. */
export function rateError(text: string): string {
  const rate = Number(text);
  if (!text.trim() || Number.isNaN(rate)) return `Enter a rate between 0 and ${MAX_RATE_PCT}%.`;
  if (rate < 0 || rate > MAX_RATE_PCT) return `The rate must be between 0 and ${MAX_RATE_PCT}%.`;
  if (Math.abs(rate * 100 - Math.round(rate * 100)) > 1e-9) return "Use at most two decimal places.";
  return "";
}
