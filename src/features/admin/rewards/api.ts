import { ApiError, api } from "@/lib/api";
import { pageInfo, type PageInfo, type PageParams } from "@/lib/paging";
import type { FulfilmentStatus, Redemption, Reward, RewardIcon, RewardStatus } from "./types";

const CATEGORY: Record<string, string> = { travel: "Travel", experiences: "Experience", merch: "Merchandise" };
const FULFILMENT: Record<string, string> = {
  instant_voucher: "Instant voucher",
  provider_confirm: "Provider confirms",
  shipped: "Shipped",
  provider_site: "Provider site",
};
const ICON: Record<string, RewardIcon> = { travel: "globe", experiences: "star", merch: "gift" };

type ApiReward = {
  id: string;
  title: string;
  category: string;
  fulfilment: string;
  status: "draft" | "submitted" | "approved" | "rejected" | "published" | "paused" | "archived";
  milesPrice: number;
  costMinor: number;
  stock: number | null;
  redeemedCount: number;
  minTier?: string | null;
};

function rewardStatus(r: ApiReward): RewardStatus {
  if (r.status === "published") return r.minTier === "platinum" ? "Platinum" : "Live";
  if (r.status === "paused") return "Hidden";
  return "Draft";
}

function toReward(r: ApiReward): Reward {
  const category = CATEGORY[r.category] ?? r.category;
  const fulfilment = FULFILMENT[r.fulfilment] ?? r.fulfilment;
  return {
    id: r.id,
    name: r.title,
    sub: `${category} · ${fulfilment.toLowerCase()}${r.minTier === "platinum" ? " · Platinum only" : ""}`,
    miles: r.milesPrice,
    cost: Math.round((r.costMinor ?? 0) / 100),
    redeemed: r.redeemedCount ?? 0,
    status: rewardStatus(r),
    icon: ICON[r.category] ?? "gift",
    category,
    fulfilment,
    stock: r.stock,
  };
}

export async function listRewards(): Promise<Reward[]> {
  const { data } = await api<ApiReward[]>("/admin/rewards", { query: { limit: 100 } });
  return data.filter((r) => r.status !== "archived").map(toReward);
}

/* ---------------------------------- redemptions --------------------------------- */

type ApiRedemption = {
  id: string;
  publicId: string;
  status: string;
  reward: { title: string; category: string; fulfilment: string };
  agent: { name: string; agencyName: string };
  miles: number;
  cashMinor: number;
  createdAt?: string;
  agreed?: { settleMinor: number | null };
  voucher?: { code: string; validUntil: string | null } | null;
};

function fulfilmentStatus(r: ApiRedemption): FulfilmentStatus {
  switch (r.status) {
    case "fulfilled":
    case "used":
      return "Delivered";
    case "refunded":
    case "timed_out":
    case "cancelled":
    case "rejected":
    case "payment_failed":
      return "Refunded";
    case "awaiting_provider":
      return "With provider";
    case "confirmed":
      return r.reward.fulfilment === "provider_confirm" ? "With provider" : "To fulfil";
    default:
      return "To fulfil";
  }
}

function claimedWhen(iso: string | undefined): { claimed: string; time: string } {
  if (!iso) return { claimed: "", time: "00:00" };
  const d = new Date(iso);
  const days = Math.floor((Date.now() - d.getTime()) / 86400000);
  const claimed =
    days < 1
      ? "Today"
      : days === 1
        ? "Yesterday"
        : days < 14
          ? `${days} days ago`
          : d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  return { claimed, time: d.toISOString().slice(11, 16) };
}

function toRedemption(r: ApiRedemption): Redemption {
  const when = claimedWhen(r.createdAt);
  const category = CATEGORY[r.reward.category] ?? r.reward.category;
  const valid = r.voucher?.validUntil;
  return {
    id: r.id,
    publicId: r.publicId,
    agent: r.agent.name,
    agency: r.agent.agencyName,
    tier: "",
    reward: r.reward.title,
    rewardSub: `${category} · ${(FULFILMENT[r.reward.fulfilment] ?? r.reward.fulfilment).toLowerCase()}`,
    miles: r.miles,
    cash: r.cashMinor / 100,
    cost: (r.agreed?.settleMinor ?? 0) / 100,
    claimed: when.claimed,
    claimedTime: when.time,
    status: fulfilmentStatus(r),
    code: r.voucher?.code ?? "No voucher",
    expires: valid ? new Date(valid).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "n/a",
  };
}

export async function listRedemptions(paging: PageParams): Promise<{ redemptions: Redemption[]; page: PageInfo }> {
  const { data, meta } = await api<ApiRedemption[]>("/admin/redemptions", { query: { ...paging } });
  return { redemptions: data.map(toRedemption), page: pageInfo(meta, paging, data.length) };
}

export async function getRedemption(id: string): Promise<Redemption | null> {
  try {
    return toRedemption((await api<ApiRedemption>(`/admin/redemptions/${id}`)).data);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}
