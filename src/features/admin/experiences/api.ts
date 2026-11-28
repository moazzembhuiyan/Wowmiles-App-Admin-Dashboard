import { api } from "@/lib/api";
import { pageInfo, type PageInfo, type PageParams } from "@/lib/paging";
import { countryName, type Provider, type ProviderStatus } from "./types";

type ApiProvider = {
  id: string;
  name: string;
  status: "pending" | "active" | "blocked";
  profile: { legalName: string; tradingName: string; country: string };
  agreement: { commissionPct: number } | null;
  rewards: { live: number; total: number };
  awaitingCount: number;
  dueMinor: number;
};

const eur = (minor: number) => `€${(minor / 100).toLocaleString("en-US", { maximumFractionDigits: 2 })}`;

function toProvider(p: ApiProvider): Provider {
  const status: ProviderStatus = p.status === "blocked" ? "Paused" : p.status === "pending" || p.rewards.total === 0 ? "Onboarding" : "Active";
  return {
    id: p.id,
    name: p.profile.tradingName || p.name,
    region: countryName(p.profile.country),
    listings: p.rewards.total,
    liveListings: p.rewards.live,
    model: p.agreement ? "Commission" : "No agreement",
    commission: p.agreement ? `${p.agreement.commissionPct}%` : "None",
    settlement: eur(p.dueMinor),
    dueMinor: p.dueMinor,
    awaiting: p.awaitingCount,
    status,
  };
}

export async function listProviders(paging: PageParams): Promise<{ providers: Provider[]; page: PageInfo }> {
  const { data, meta } = await api<ApiProvider[]>("/admin/providers", { query: { ...paging } });
  return { providers: data.map(toProvider), page: pageInfo(meta, paging, data.length) };
}
