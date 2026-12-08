import type { Metadata } from "next";
import { readParam, readPaging, type SearchParams } from "@/lib/paging";
import ReversalsContainer from "../_components/ReversalsContainer";

export const metadata: Metadata = { title: "Reversals" };

export default async function ReversalsPage({ searchParams }: { searchParams: SearchParams }) {
  const [paging, tab] = await Promise.all([readPaging(searchParams), readParam(searchParams, "tab")]);
  return <ReversalsContainer paging={paging} tab={tab} />;
}
