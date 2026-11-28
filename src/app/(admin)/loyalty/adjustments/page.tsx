import type { Metadata } from "next";
import { readPaging, type SearchParams } from "@/lib/paging";
import { countNegative, listAdjustments } from "@/features/admin/loyalty/api";
import { LoyaltyHub } from "@/features/admin/loyalty/components/loyalty-hub";

export const metadata: Metadata = { title: "Adjustments" };

export default async function AdjustmentsPage({ searchParams }: { searchParams: SearchParams }) {
  const [log, negative] = await Promise.all([listAdjustments(await readPaging(searchParams)), countNegative()]);
  return <LoyaltyHub view="adjustments" adjustments={log.adjustments} page={log.page} negativeCount={negative} />;
}
