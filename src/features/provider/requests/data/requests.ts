import type { PillTone } from "@/components/ui";

export type RequestStatus = "Awaiting you" | "Upcoming" | "Issued" | "Disputed";

export type ProviderRequest = {
  /** Backend id, used in routes and actions. */
  id: string;
  /** Reference shown to people, e.g. RD-10042. */
  publicId: string;
  redeemed: string;
  agent: string;
  agency: string;
  experience: string;
  guests: string[];
  guestCount: number;
  /** Deadline, outcome or dispute reason, depending on status. */
  respondBy: string;
  respondByDay: string;
  respondByTime: string;
  status: RequestStatus;
  /** Days since the agent redeemed; only meaningful while awaiting. */
  ageDays: number;
  date: string;
  secondChoice?: string;
  pickup: string;
  notes?: string;
  included: string;
  notIncluded: string;
  cancellation: string;
  miles: number;
  /** What the provider settles at, in euros (0 when the admin has not set it). */
  rate: number;
  /** A change request is waiting for the agent's reply. */
  changeOpen: boolean;
};

export const STATUS_TONE: Record<RequestStatus, PillTone> = {
  "Awaiting you": "warning",
  Upcoming: "info",
  Issued: "success",
  Disputed: "error",
};

export function firstName(request: ProviderRequest) {
  return request.agent.split(" ")[0];
}

export function formatEuro(amount: number) {
  return `€${amount.toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function guestsLabel(count: number) {
  return `${count} ${count === 1 ? "guest" : "guests"}`;
}
