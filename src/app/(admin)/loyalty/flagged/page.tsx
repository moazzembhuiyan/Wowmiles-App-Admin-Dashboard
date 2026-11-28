import type { Metadata } from "next";
import { readPaging, type SearchParams } from "@/lib/paging";
import { listFlagged } from "@/features/admin/loyalty/api";
import { LoyaltyHub } from "@/features/admin/loyalty/components/loyalty-hub";

export const metadata: Metadata = { title: "Flagged activity" };

export default async function FlaggedPage({ searchParams }: { searchParams: SearchParams }) {
  const { items, page } = await listFlagged(await readPaging(searchParams));
  return <LoyaltyHub view="flagged" flagged={items} page={page} />;
}
