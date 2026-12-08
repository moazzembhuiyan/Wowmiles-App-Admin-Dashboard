import type { Metadata } from "next";
import { readParam, readPaging, type SearchParams } from "@/lib/paging";
import AgenciesContainer from "./_components/AgenciesContainer";

export const metadata: Metadata = { title: "Agencies" };

export default async function AgenciesPage({ searchParams }: { searchParams: SearchParams }) {
  const { page, searchTerm } = await readPaging(searchParams);
  const [tab, route] = await Promise.all([readParam(searchParams, "tab"), readParam(searchParams, "route")]);
  return <AgenciesContainer tab={tab} route={route} page={page} searchTerm={searchTerm} />;
}
