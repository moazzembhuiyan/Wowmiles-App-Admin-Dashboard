import type { Metadata } from "next";
import { readPaging, type SearchParams } from "@/lib/paging";
import LoyaltyContainer from "../_components/LoyaltyContainer";

export const metadata: Metadata = { title: "Adjustments" };

export default async function AdjustmentsPage({ searchParams }: { searchParams: SearchParams }) {
  return <LoyaltyContainer view="adjustments" paging={await readPaging(searchParams)} />;
}
