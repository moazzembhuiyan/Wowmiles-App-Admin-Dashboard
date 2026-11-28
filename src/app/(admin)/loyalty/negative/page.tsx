import type { Metadata } from "next";
import { readPaging, type SearchParams } from "@/lib/paging";
import { countNegative, listBalances } from "@/features/admin/loyalty/api";
import { LoyaltyHub } from "@/features/admin/loyalty/components/loyalty-hub";

export const metadata: Metadata = { title: "Negative balances" };

export default async function NegativeBalancesPage({ searchParams }: { searchParams: SearchParams }) {
  const [balances, negative] = await Promise.all([listBalances(await readPaging(searchParams), true), countNegative()]);
  return <LoyaltyHub view="negative" agents={balances.agents} page={balances.page} negativeCount={negative} />;
}
