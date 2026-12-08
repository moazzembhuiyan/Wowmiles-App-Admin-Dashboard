import type { Metadata } from "next";
import { readPaging, type SearchParams } from "@/lib/paging";
import RequestsContainer from "./_components/RequestsContainer";

export const metadata: Metadata = { title: "Requests" };

export default async function ProviderRequestsPage({ searchParams }: { searchParams: SearchParams }) {
  return <RequestsContainer paging={await readPaging(searchParams)} />;
}
