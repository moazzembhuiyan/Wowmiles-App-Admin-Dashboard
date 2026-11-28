export type RewardStatus = "Live" | "Platinum" | "Draft" | "Hidden";
export type RewardIcon = "globe" | "wallet" | "star" | "plane" | "building" | "gift";

export type Reward = {
  id: string;
  name: string;
  sub: string;
  miles: number;
  cost: number;
  redeemed: number;
  status: RewardStatus;
  icon: RewardIcon;
  category: string;
  fulfilment: string;
  /** null when the reward has no stock limit. */
  stock: number | null;
};

/** Prefilled values for the reward form when editing; numbers are strings because they feed text inputs. */
export type RewardFormValues = {
  id: string;
  name: string;
  category: string;
  fulfilment: string;
  miles: string;
  cost: string;
  allowMilesCash: boolean;
  /** Empty when the reward has no stock limit. */
  stock: string;
  visibleTo: string;
};

export const rewardCategories = ["Travel", "Merchandise", "Experience"];
export const rewardFulfilments = ["Instant voucher", "Shipped", "Provider confirms"];
export const milesPlusCash = ["Allowed", "Not allowed"];
export const rewardVisibility = ["All agents", "Silver and above", "Gold and above", "Platinum only"];

export type FulfilmentStatus = "To fulfil" | "With provider" | "Shipped" | "Delivered" | "Refunded";

export type DisputeOutcome = "refund" | "settle" | "reject";

export type Dispute = {
  status: "open" | "resolved";
  reason: string;
  details: string;
  opened: string;
  outcome: DisputeOutcome | null;
  note: string;
};

export type RedemptionTab = "all" | "disputed";

export const toRedemptionTab = (v: string | undefined): RedemptionTab => (v === "disputed" ? "disputed" : "all");

export type Redemption = {
  id: string;
  /** Reference shown to people, such as RD-10042. */
  publicId: string;
  agent: string;
  agency: string;
  tier: string;
  reward: string;
  rewardSub: string;
  miles: number;
  cash: number;
  cost: number;
  claimed: string;
  claimedTime: string;
  status: FulfilmentStatus;
  code: string;
  expires: string;
  /** Null when the agent or provider never opened a dispute. */
  dispute: Dispute | null;
};
