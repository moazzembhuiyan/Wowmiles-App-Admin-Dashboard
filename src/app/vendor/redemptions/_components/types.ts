import type { PillTone } from "@/components/ui";

export type RedemptionStatus = "Awaiting provider" | "Confirmed" | "Fulfilled" | "Refunded" | "Other";

/** A redemption that spent miles this supplier funded. Mirrors `GET /supplier/redemptions`. */
export type SupplierRedemption = {
  id: string;
  date: string;
  reward: string;
  agent: string;
  agency: string;
  tier: "Platinum" | "Gold" | "Silver";
  totalMiles: number;
  fundedMiles: number;
  fundedEur: number;
  status: RedemptionStatus;
};

export type RedemptionSummary = { redemptions: number; fundedMiles: number; fundedEur: number; refundedMiles: number };

export const STATUS_TONE: Record<RedemptionStatus, PillTone> = {
  "Awaiting provider": "warning",
  Confirmed: "info",
  Fulfilled: "success",
  Refunded: "neutral",
  Other: "neutral",
};

export const eur = (n: number) => `€${n.toLocaleString("en", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
