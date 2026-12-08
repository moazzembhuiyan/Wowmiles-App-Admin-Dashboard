import type { Metadata } from "next";
import { readParam, readPaging, type SearchParams } from "@/lib/paging";
import ConsultantsContainer from "./_components/ConsultantsContainer";

export const metadata: Metadata = { title: "Consultants" };

export default async function ConsultantsPage({ searchParams }: { searchParams: SearchParams }) {
  const { page, searchTerm } = await readPaging(searchParams);
  const [tab, tier] = await Promise.all([readParam(searchParams, "tab"), readParam(searchParams, "tier")]);
  return <ConsultantsContainer tab={tab} tier={tier} page={page} searchTerm={searchTerm} />;
}
