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
  stock: number;
};

export const rewards: Reward[] = [
  { id: "r1", name: "Airport lounge access pass", sub: "Travel · instant voucher", miles: 400, cost: 40, redeemed: 182, status: "Live", icon: "globe", category: "Travel", fulfilment: "Instant voucher", stock: 250 },
  { id: "r2", name: "WowMiles power bank", sub: "Merchandise · shipped", miles: 250, cost: 25, redeemed: 94, status: "Live", icon: "wallet", category: "Merchandise", fulfilment: "Shipped", stock: 400 },
  { id: "r3", name: "Desert safari for two", sub: "Experience · provider confirms", miles: 1200, cost: 120, redeemed: 23, status: "Live", icon: "star", category: "Experience", fulfilment: "Provider confirms", stock: 60 },
  { id: "r4", name: "Emirates seat upgrade", sub: "Travel · provider confirms", miles: 2000, cost: 200, redeemed: 11, status: "Live", icon: "plane", category: "Travel", fulfilment: "Provider confirms", stock: 30 },
  { id: "r5", name: "Hilton one-night stay", sub: "Travel · Platinum only", miles: 1800, cost: 180, redeemed: 4, status: "Platinum", icon: "building", category: "Travel", fulfilment: "Provider confirms", stock: 20 },
  { id: "r6", name: "Branded luggage set", sub: "Merchandise · shipped", miles: 1500, cost: 150, redeemed: 0, status: "Draft", icon: "gift", category: "Merchandise", fulfilment: "Shipped", stock: 80 },
  { id: "r7", name: "Spa day voucher", sub: "Experience · instant voucher", miles: 900, cost: 90, redeemed: 37, status: "Live", icon: "star", category: "Experience", fulfilment: "Instant voucher", stock: 120 },
  { id: "r8", name: "Noise-cancelling headphones", sub: "Merchandise · shipped", miles: 3200, cost: 320, redeemed: 6, status: "Live", icon: "wallet", category: "Merchandise", fulfilment: "Shipped", stock: 15 },
  { id: "r9", name: "Fast-track security", sub: "Travel · instant voucher", miles: 150, cost: 15, redeemed: 211, status: "Live", icon: "globe", category: "Travel", fulfilment: "Instant voucher", stock: 500 },
  { id: "r10", name: "Maldives sunset cruise", sub: "Experience · provider confirms", miles: 1600, cost: 160, redeemed: 9, status: "Platinum", icon: "star", category: "Experience", fulfilment: "Provider confirms", stock: 24 },
  { id: "r11", name: "Hotel late checkout", sub: "Travel · instant voucher", miles: 300, cost: 30, redeemed: 58, status: "Live", icon: "building", category: "Travel", fulfilment: "Instant voucher", stock: 300 },
  { id: "r12", name: "Travel adapter kit", sub: "Merchandise · shipped", miles: 200, cost: 20, redeemed: 0, status: "Draft", icon: "gift", category: "Merchandise", fulfilment: "Shipped", stock: 200 },
];

export const rewardCategories = ["Travel", "Merchandise", "Experience"];
export const rewardFulfilments = ["Instant voucher", "Shipped", "Provider confirms"];
export const milesPlusCash = ["Allowed", "Not allowed"];
export const rewardVisibility = ["All agents", "Silver and above", "Gold and above", "Platinum only"];

export type FulfilmentStatus = "To fulfil" | "With provider" | "Shipped" | "Delivered" | "Refunded";

export type Redemption = {
  id: string;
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

export const redemptions: Redemption[] = [
  { id: "RDM-2026-0412", agent: "Prosenjit Banik", agency: "Gulf Horizon Travel", tier: "Gold", reward: "Airport lounge access pass", rewardSub: "Travel · instant voucher", miles: 400, cash: 0, cost: 40, claimed: "Today", claimedTime: "09:14", status: "To fulfil", code: "WM-LNG-4471", expires: "31 May 2027" },
  { id: "RDM-2026-0409", agent: "Mariam Al Fahim", agency: "Pearl Voyages", tier: "Silver", reward: "Desert safari for two", rewardSub: "Experience · provider confirms", miles: 1200, cash: 0, cost: 120, claimed: "Yesterday", claimedTime: "16:42", status: "With provider", code: "WM-SAF-3308", expires: "30 Jun 2027" },
  { id: "RDM-2026-0405", agent: "Thomas Keller", agency: "Nordic Voyages AS", tier: "Gold", reward: "Emirates seat upgrade", rewardSub: "Travel · provider confirms", miles: 2000, cash: 40, cost: 200, claimed: "2 days ago", claimedTime: "11:05", status: "To fulfil", code: "WM-UPG-2290", expires: "31 Jan 2027" },
  { id: "RDM-2026-0398", agent: "Sofia Marchetti", agency: "Levant Travel Co.", tier: "Silver", reward: "WowMiles power bank", rewardSub: "Merchandise · shipped", miles: 250, cash: 0, cost: 25, claimed: "3 days ago", claimedTime: "14:30", status: "Shipped", code: "WM-PWR-1184", expires: "n/a" },
  { id: "RDM-2026-0391", agent: "Daniel Okafor", agency: "Beverly Travel Ltd.", tier: "Platinum", reward: "Hilton one-night stay", rewardSub: "Travel · Platinum only", miles: 1800, cash: 0, cost: 180, claimed: "5 days ago", claimedTime: "10:21", status: "Delivered", code: "WM-HTL-0927", expires: "31 Mar 2027" },
  { id: "RDM-2026-0384", agent: "Leila Haddad", agency: "Gulf Horizon Travel", tier: "Gold", reward: "Branded luggage set", rewardSub: "Merchandise · shipped", miles: 1500, cash: 0, cost: 150, claimed: "1 week ago", claimedTime: "17:48", status: "Refunded", code: "WM-LGG-0761", expires: "n/a" },
  { id: "RDM-2026-0377", agent: "Arjun Mehta", agency: "Pearl Voyages", tier: "Silver", reward: "Fast-track security", rewardSub: "Travel · instant voucher", miles: 150, cash: 0, cost: 15, claimed: "1 week ago", claimedTime: "08:12", status: "Delivered", code: "WM-FTS-6620", expires: "28 Feb 2027" },
  { id: "RDM-2026-0371", agent: "Nadia Rahman", agency: "Levant Travel Co.", tier: "Gold", reward: "Spa day voucher", rewardSub: "Experience · instant voucher", miles: 900, cash: 0, cost: 90, claimed: "8 days ago", claimedTime: "13:37", status: "Delivered", code: "WM-SPA-5513", expires: "30 Apr 2027" },
  { id: "RDM-2026-0366", agent: "Lars Eriksen", agency: "Nordic Voyages AS", tier: "Silver", reward: "Hotel late checkout", rewardSub: "Travel · instant voucher", miles: 300, cash: 0, cost: 30, claimed: "9 days ago", claimedTime: "19:02", status: "Delivered", code: "WM-LCO-4402", expires: "31 Jan 2027" },
  { id: "RDM-2026-0360", agent: "Camila Torres", agency: "Beverly Travel Ltd.", tier: "Gold", reward: "Maldives sunset cruise", rewardSub: "Experience · provider confirms", miles: 1600, cash: 0, cost: 160, claimed: "10 days ago", claimedTime: "12:15", status: "With provider", code: "WM-CRU-3391", expires: "30 Sep 2027" },
  { id: "RDM-2026-0352", agent: "Yusuf Demir", agency: "Gulf Horizon Travel", tier: "Silver", reward: "WowMiles power bank", rewardSub: "Merchandise · shipped", miles: 250, cash: 0, cost: 25, claimed: "11 days ago", claimedTime: "15:50", status: "Shipped", code: "WM-PWR-1102", expires: "n/a" },
  { id: "RDM-2026-0347", agent: "Hannah Weiss", agency: "Pearl Voyages", tier: "Gold", reward: "Airport lounge access pass", rewardSub: "Travel · instant voucher", miles: 400, cash: 0, cost: 40, claimed: "12 days ago", claimedTime: "09:44", status: "Delivered", code: "WM-LNG-4399", expires: "30 Apr 2027" },
  { id: "RDM-2026-0340", agent: "Omar Siddiqui", agency: "Levant Travel Co.", tier: "Silver", reward: "Desert safari for two", rewardSub: "Experience · provider confirms", miles: 1200, cash: 0, cost: 120, claimed: "2 weeks ago", claimedTime: "11:28", status: "Refunded", code: "WM-SAF-3201", expires: "n/a" },
];

export function getRedemption(id: string) {
  return redemptions.find((r) => r.id.toLowerCase() === id.toLowerCase());
}
