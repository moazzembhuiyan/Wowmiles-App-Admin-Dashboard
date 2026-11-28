import type { Tier } from "@/features/admin/agencies/data/consultant";

export type LoyaltyAgent = {
  id: string;
  name: string;
  agency: string;
  available: number;
  pending: number;
  statusPoints: number;
  tier: Tier;
  /** shown under the agency name, e.g. "downgraded 6 Nov" */
  note?: string;
  tierTone: "success" | "neutral" | "error";
  member: string;
};

export const loyaltyAgents: LoyaltyAgent[] = [
  { id: "prosenjit-banik", name: "Prosenjit Banik", agency: "Gulf Horizon Travel", available: 3390, pending: 450, statusPoints: 5240, tier: "Gold", tierTone: "success", member: "March 2026" },
  { id: "karim-nader", name: "Karim Nader", agency: "Levant Travel Co.", note: "downgraded 6 Nov", available: -69, pending: 0, statusPoints: 2940, tier: "Silver", tierTone: "error", member: "April 2026" },
  { id: "dana-faraj", name: "Dana Faraj", agency: "Gulf Horizon Travel", available: 1860, pending: 0, statusPoints: 2410, tier: "Silver", tierTone: "neutral", member: "May 2026" },
  { id: "omar-haddad", name: "Omar Haddad", agency: "Pearl Voyages", available: 9120, pending: 310, statusPoints: 11400, tier: "Platinum", tierTone: "success", member: "November 2025" },
  { id: "layla-mansour", name: "Layla Mansour", agency: "Beverly Travel Ltd.", available: 640, pending: 120, statusPoints: 980, tier: "Silver", tierTone: "neutral", member: "July 2026" },
  { id: "ines-moreau", name: "Inès Moreau", agency: "Nordic Voyages AS", available: 4210, pending: 95, statusPoints: 8120, tier: "Platinum", tierTone: "success", member: "March 2026" },
  { id: "daniel-okafor", name: "Daniel Okafor", agency: "Beverly Travel Ltd.", available: 120, pending: 300, statusPoints: 410, tier: "Silver", tierTone: "neutral", member: "October 2026" },
  { id: "thomas-keller", name: "Thomas Keller", agency: "Nordic Voyages AS", available: 640, pending: 1200, statusPoints: 980, tier: "Silver", tierTone: "neutral", member: "September 2026" },
  { id: "sofia-marchetti", name: "Sofia Marchetti", agency: "Levant Travel Co.", available: 2050, pending: 450, statusPoints: 4310, tier: "Gold", tierTone: "success", member: "February 2026" },
  { id: "leila-haddad", name: "Leila Haddad", agency: "Gulf Horizon Travel", available: 5480, pending: 0, statusPoints: 9020, tier: "Platinum", tierTone: "success", member: "December 2025" },
  { id: "tomas-novak", name: "Tomas Novak", agency: "Baltic Sun Tours", note: "reversal 9 Nov", available: -120, pending: 0, statusPoints: 3320, tier: "Gold", tierTone: "success", member: "June 2026" },
  { id: "mariam-al-fahim", name: "Mariam Al Fahim", agency: "Pearl Voyages", available: 8120, pending: 220, statusPoints: 11400, tier: "Platinum", tierTone: "success", member: "January 2026" },
];

export function getLoyaltyAgent(id: string) {
  return loyaltyAgents.find((a) => a.id === id);
}

export type LedgerEntry = { id: string; date: string; title: string; detail: string; amount: number };

const prosenjitLedger: LedgerEntry[] = [
  { id: "l1", date: "2 Nov", title: "Booking approved", detail: "WM-48210 · Hilton Dubai", amount: 150 },
  { id: "l2", date: "1 Nov", title: "Reward redeemed", detail: "Airport lounge access pass", amount: -400 },
  { id: "l3", date: "28 Oct", title: "Event attendance", detail: "WTM London 2026", amount: 500 },
  { id: "l4", date: "6 Nov", title: "Booking reversed", detail: "WM-47812 cancelled · 69 unspent miles returned to Emirates", amount: -69 },
  { id: "l5", date: "19 Oct", title: "Course completed", detail: "Emirates cabin product", amount: 300 },
  { id: "l6", date: "12 Oct", title: "Booking approved", detail: "WM-47640 · MSC Cruises", amount: 90 },
];

export function getLedger(agent: LoyaltyAgent): LedgerEntry[] {
  if (agent.id === "prosenjit-banik") return prosenjitLedger;
  const base = Math.max(40, Math.round(agent.statusPoints / 40 / 10) * 10);
  return [
    { id: "g1", date: "4 Nov", title: "Booking approved", detail: "WM-48190 · Marriott Doha", amount: base },
    { id: "g2", date: "30 Oct", title: "Course completed", detail: "Hilton product certificate", amount: 200 },
    { id: "g3", date: "21 Oct", title: "Reward redeemed", detail: "Gift voucher", amount: -Math.min(300, base * 2) },
    { id: "g4", date: "14 Oct", title: "Booking approved", detail: "WM-47551 · MSC Cruises", amount: Math.round(base * 1.5) },
  ];
}

export type Adjustment = { id: string; date: string; agent: string; agentId: string; amount: number; reason: string; by: string };

export const adjustments: Adjustment[] = [
  { id: "a1", date: "7 Nov", agent: "Karim Nader", agentId: "karim-nader", amount: -120, reason: "Correction — miles credited in error", by: "Amira Nasser" },
  { id: "a2", date: "5 Nov", agent: "Omar Haddad", agentId: "omar-haddad", amount: 400, reason: "Goodwill — supplier confirmed late", by: "Amira Nasser" },
  { id: "a3", date: "3 Nov", agent: "Layla Mansour", agentId: "layla-mansour", amount: 150, reason: "Promotional credit", by: "Jonas Weber" },
  { id: "a4", date: "29 Oct", agent: "Dana Faraj", agentId: "dana-faraj", amount: 250, reason: "Goodwill — supplier confirmed late", by: "Amira Nasser" },
  { id: "a5", date: "27 Oct", agent: "Tomas Novak", agentId: "tomas-novak", amount: -300, reason: "Reversal — booking cancelled", by: "Jonas Weber" },
  { id: "a6", date: "22 Oct", agent: "Inès Moreau", agentId: "ines-moreau", amount: 100, reason: "Correction — booking miscredited", by: "Amira Nasser" },
  { id: "a7", date: "18 Oct", agent: "Prosenjit Banik", agentId: "prosenjit-banik", amount: 90, reason: "Promotional credit", by: "Jonas Weber" },
];

export type FlaggedItem = { id: string; agentId: string; agent: string; agency: string; why: string; booking: string; milesAtRisk: number; raised: string };

export const flagged: FlaggedItem[] = [
  { id: "f1", agentId: "daniel-okafor", agent: "Daniel Okafor", agency: "Beverly Travel Ltd.", why: "Same supplier reference twice in 90 days", booking: "WM-48102 / WM-48077", milesAtRisk: 300, raised: "Today" },
  { id: "f2", agentId: "thomas-keller", agent: "Thomas Keller", agency: "Nordic Voyages AS", why: "Booking value above the agency average by 12×", booking: "WM-48044", milesAtRisk: 1200, raised: "Yesterday" },
  { id: "f3", agentId: "sofia-marchetti", agent: "Sofia Marchetti", agency: "Levant Travel Co.", why: "Supplier has not confirmed after 14 days", booking: "WM-47955", milesAtRisk: 450, raised: "3 days ago" },
];

export const adjustReasons = {
  add: ["Goodwill — supplier confirmed late", "Correction — booking miscredited", "Promotional credit"],
  remove: ["Correction — miles credited in error", "Reversal — booking cancelled", "Policy breach"],
} as const;

export const fmt = (n: number) => n.toLocaleString("en").replace("-", "−");
export const fmtSigned = (n: number) => (n > 0 ? `+${fmt(n)}` : fmt(n));
