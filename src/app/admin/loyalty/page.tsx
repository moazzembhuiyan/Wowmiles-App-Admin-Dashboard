import type { Metadata } from "next";
import { readParam, readPaging, type SearchParams } from "@/lib/paging";
import LoyaltyContainer from "./_components/LoyaltyContainer";

export const metadata: Metadata = { title: "Loyalty" };

export default async function LoyaltyPage({ searchParams }: { searchParams: SearchParams }) {
  const [paging, tier] = await Promise.all([readPaging(searchParams), readParam(searchParams, "tier")]);
  return <LoyaltyContainer view="balances" paging={paging} tier={tier} />;
}
