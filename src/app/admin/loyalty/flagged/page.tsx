import type { Metadata } from "next";
import { readPaging, type SearchParams } from "@/lib/paging";
import LoyaltyContainer from "../_components/LoyaltyContainer";

export const metadata: Metadata = { title: "Flagged activity" };

export default async function FlaggedPage({ searchParams }: { searchParams: SearchParams }) {
  return <LoyaltyContainer view="flagged" paging={await readPaging(searchParams)} />;
}
