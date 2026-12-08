export type Tier = "Silver" | "Gold" | "Platinum";
export type ConsultantStatus = "Awaiting verification" | "Active" | "Rejected" | "Suspended";
export type ConsultantBucket = "pending" | "active" | "rejected";

export type Consultant = {
  id: string;
  name: string;
  email: string;
  agency: string;
  tier: Tier;
  bookings: number;
  miles: number;
  milesTone: "warning" | "error" | "success";
  pendingBookings: number;
  statusPoints: number;
  courses: number;
  eventsAttended: number;
  joined: string;
  verified: string;
  wallet: string;
  status: ConsultantStatus;
  badges: { title: string; sub: string; state: string }[];
};

export const TIER_THRESHOLDS = { Gold: 3000, Platinum: 8000 } as const;

export function pointsToNextTier(points: number) {
  if (points >= TIER_THRESHOLDS.Platinum) return null;
  if (points >= TIER_THRESHOLDS.Gold) return { tier: "Platinum", gap: TIER_THRESHOLDS.Platinum - points };
  return { tier: "Gold", gap: TIER_THRESHOLDS.Gold - points };
}

export function consultantBucket(status: ConsultantStatus): ConsultantBucket {
  if (status === "Awaiting verification") return "pending";
  if (status === "Active") return "active";
  return "rejected";
}

export const consultantTabs = [
  { key: "pending", label: "Awaiting verification" },
  { key: "active", label: "Active" },
  { key: "rejected", label: "Rejected" },
] as const;

export const suspendReasons = [
  "Duplicate bookings under review",
  "Suspected fraudulent activity",
  "Agency requested suspension",
  "Terms of service breach",
];

export const nf = (n: number) => n.toLocaleString("en").replace("-", "−");
