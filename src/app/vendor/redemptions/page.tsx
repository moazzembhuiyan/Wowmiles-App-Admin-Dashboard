import type { Metadata } from "next";
import { readPaging, type SearchParams } from "@/lib/paging";
import { RedemptionsContainer } from "./_components/RedemptionsContainer";

export const metadata: Metadata = { title: "Redemptions" };

export default async function RedemptionsPage({ searchParams }: { searchParams: SearchParams }) {
  return <RedemptionsContainer paging={await readPaging(searchParams)} />;
}
