import type { Metadata } from "next";
import { readParam, readPaging, type SearchParams } from "@/lib/paging";
import LoyaltyContainer from "../_components/LoyaltyContainer";

export const metadata: Metadata = { title: "Negative balances" };

export default async function NegativeBalancesPage({ searchParams }: { searchParams: SearchParams }) {
  const [paging, tier] = await Promise.all([readPaging(searchParams), readParam(searchParams, "tier")]);
  return <LoyaltyContainer view="negative" paging={paging} tier={tier} />;
}
