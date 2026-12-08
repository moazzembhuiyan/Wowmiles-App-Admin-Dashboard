import type { Metadata } from "next";
import { readPaging, type SearchParams } from "@/lib/paging";
import { NetworkContainer } from "./_components/NetworkContainer";

export const metadata: Metadata = { title: "Network" };

export default async function NetworkPage({ searchParams }: { searchParams: SearchParams }) {
  return <NetworkContainer paging={await readPaging(searchParams)} />;
}
