export type Tier = "Silver" | "Gold" | "Platinum";

export type LoyaltyAgent = {
  /** Backend user id, the route id. */
  id: string;
  name: string;
  agency: string;
  available: number;
  pending: number;
  statusPoints: number;
  lifetimeEarned: number;
  lifetimeRedeemed: number;
  tier: Tier;
  /** shown under the agency name, e.g. "owes 69 miles" */
  note?: string;
  tierTone: "success" | "neutral" | "error";
  member: string;
};

export type LedgerEntry = { id: string; date: string; title: string; detail: string; amount: number };
export type Adjustment = { id: string; date: string; agent: string; agentId: string; amount: number; reason: string; by: string };
export type FlaggedItem = { id: string; agentId: string; agent: string; agency: string; why: string; booking: string; milesAtRisk: number; raised: string; shortfalls: OpenShortfall[] };
export type OpenShortfall = { id: string; amount: number };

/** Reason labels in the adjustment dialog and the backend reason code each one maps to. */
export const adjustReasons = {
  add: ["Goodwill — supplier confirmed late", "Correction — booking miscredited", "Promotional credit"],
  remove: ["Correction — miles credited in error", "Reversal — booking cancelled", "Policy breach"],
} as const;

export const reasonCode = (label: string) =>
  label.startsWith("Goodwill") ? "goodwill" : label.startsWith("Correction") ? "correction" : label.startsWith("Promotional") ? "promo" : "other";

export const TIER_THRESHOLDS = { Gold: 3000, Platinum: 8000 } as const;

export function pointsToNextTier(points: number) {
  if (points >= TIER_THRESHOLDS.Platinum) return null;
  if (points >= TIER_THRESHOLDS.Gold) return { tier: "Platinum", gap: TIER_THRESHOLDS.Platinum - points };
  return { tier: "Gold", gap: TIER_THRESHOLDS.Gold - points };
}

export const fmt = (n: number) => n.toLocaleString("en").replace("-", "−");
export const fmtSigned = (n: number) => (n > 0 ? `+${fmt(n)}` : fmt(n));
