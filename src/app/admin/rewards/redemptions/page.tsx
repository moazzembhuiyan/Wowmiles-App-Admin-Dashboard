import type { Metadata } from "next";
import { Suspense } from "react";
import { readParam, readPaging, type SearchParams } from "@/lib/paging";
import { RedemptionsContainer } from "../_components/redemptions-container";
import { toRedemptionTab } from "../_components/types";

export const metadata: Metadata = { title: "Redemptions" };

export default async function RedemptionsPage({ searchParams }: { searchParams: SearchParams }) {
  const tab = toRedemptionTab(await readParam(searchParams, "tab"));
  const paging = await readPaging(searchParams);
  return (
    <Suspense>
      <RedemptionsContainer paging={paging} tab={tab} />
    </Suspense>
  );
}
