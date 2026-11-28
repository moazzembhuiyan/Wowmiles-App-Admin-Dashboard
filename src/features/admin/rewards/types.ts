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

export const rewardCategories = ["Travel", "Merchandise", "Experience"];
export const rewardFulfilments = ["Instant voucher", "Shipped", "Provider confirms"];
export const milesPlusCash = ["Allowed", "Not allowed"];
export const rewardVisibility = ["All agents", "Silver and above", "Gold and above", "Platinum only"];

export type FulfilmentStatus = "To fulfil" | "With provider" | "Shipped" | "Delivered" | "Refunded";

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
};
