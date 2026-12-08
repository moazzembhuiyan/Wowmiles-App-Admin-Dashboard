import type { Metadata } from "next";
import { readPaging, type SearchParams } from "@/lib/paging";
import AppealsContainer from "../_components/AppealsContainer";

export const metadata: Metadata = { title: "Appeals" };

export default async function AppealsPage({ searchParams }: { searchParams: SearchParams }) {
  return <AppealsContainer paging={await readPaging(searchParams)} />;
}
