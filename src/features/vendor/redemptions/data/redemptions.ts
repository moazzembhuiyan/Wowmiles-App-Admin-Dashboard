import type { PillTone } from "@/components/ui";

export type RedemptionStatus = "Awaiting provider" | "Confirmed" | "Fulfilled" | "Refunded";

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
  status: RedemptionStatus;
};

export const STATUS_TONE: Record<RedemptionStatus, PillTone> = {
  "Awaiting provider": "warning",
  Confirmed: "info",
  Fulfilled: "success",
  Refunded: "neutral",
};

/** Funded miles are worth EUR 0.10 each. */
export const milesToEur = (miles: number) => miles * 0.1;
export const eur = (n: number) => `€${n.toLocaleString("en", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;

export const redemptions: SupplierRedemption[] = [
  { id: "RD-00345", date: "18 Nov", reward: "Desert safari for two", agent: "Sara Khan", agency: "Skyline Travel LLC", tier: "Gold", totalMiles: 12000, fundedMiles: 4000, status: "Confirmed" },
  { id: "RD-00341", date: "17 Nov", reward: "Spa day, half day", agent: "Omar Haddad", agency: "Pearl Voyages", tier: "Silver", totalMiles: 900, fundedMiles: 900, status: "Awaiting provider" },
  { id: "RD-00336", date: "15 Nov", reward: "Private dhow dinner", agent: "Mira Khalil", agency: "Pearl Voyages", tier: "Platinum", totalMiles: 2600, fundedMiles: 1300, status: "Awaiting provider" },
  { id: "RD-00329", date: "12 Nov", reward: "Spa day, full day", agent: "Hana Saleh", agency: "Levant Travel", tier: "Gold", totalMiles: 1500, fundedMiles: 1500, status: "Fulfilled" },
  { id: "RD-00322", date: "10 Nov", reward: "Desert safari for two", agent: "Dana Faraj", agency: "Gulf Horizon Travel", tier: "Gold", totalMiles: 1200, fundedMiles: 600, status: "Fulfilled" },
  { id: "RD-00317", date: "8 Nov", reward: "Private dhow dinner", agent: "Karim Nader", agency: "Levant Travel", tier: "Silver", totalMiles: 2600, fundedMiles: 2600, status: "Refunded" },
  { id: "RD-00304", date: "4 Nov", reward: "Spa day, half day", agent: "Tariq Aziz", agency: "Gulf Horizon Travel", tier: "Gold", totalMiles: 900, fundedMiles: 450, status: "Fulfilled" },
  { id: "RD-00298", date: "2 Nov", reward: "Desert safari for two", agent: "Inès Moreau", agency: "Nordic Voyages", tier: "Platinum", totalMiles: 1200, fundedMiles: 1200, status: "Fulfilled" },
];
