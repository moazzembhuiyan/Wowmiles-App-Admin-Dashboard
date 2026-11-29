import type { Metadata } from "next";
import { readParam, readPaging, type SearchParams } from "@/lib/paging";
import { countNegative, listBalances } from "@/features/admin/loyalty/api";
import { LoyaltyHub } from "@/features/admin/loyalty/components/loyalty-hub";

export const metadata: Metadata = { title: "Loyalty" };

export default async function LoyaltyPage({ searchParams }: { searchParams: SearchParams }) {
  const tier = await readParam(searchParams, "tier");
  const [balances, negative] = await Promise.all([listBalances(await readPaging(searchParams), false, tier), countNegative()]);
  return <LoyaltyHub view="balances" agents={balances.agents} page={balances.page} negativeCount={negative} tier={tier} />;
}
