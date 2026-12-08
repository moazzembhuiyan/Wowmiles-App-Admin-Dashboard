import type { ApiProvider } from "@/redux/api/experiencesApi";
import { parseApiError } from "@/utils/customMessage";
import { countryName, type Provider, type ProviderStatus } from "./types";

const eur = (minor: number) => `€${(minor / 100).toLocaleString("en-US", { maximumFractionDigits: 2 })}`;

export function toProvider(p: ApiProvider): Provider {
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

const MESSAGES: Record<string, string> = {
  ADMIN_READ_ONLY: "Your role has read-only access.",
  ADMIN_PERMISSION_DENIED: "Your role cannot do this.",
  HTTP_404: "This item no longer exists.",
  HTTP_409: "This was changed by someone else. Refresh and try again.",
};

/** Same readable messages the server actions returned; `extra` overrides per call. */
export function providerError(err: unknown, extra: Record<string, string> = {}) {
  const p = parseApiError(err);
  return extra[p.code] ?? MESSAGES[p.code] ?? p.message;
}
