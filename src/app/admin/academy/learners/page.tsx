import type { Metadata } from "next";
import { readPaging, type SearchParams } from "@/lib/paging";
import LearnersContainer from "./_components/LearnersContainer";

export const metadata: Metadata = { title: "Learner progress" };

export default async function LearnersPage({ searchParams }: { searchParams: SearchParams }) {
  const { page, searchTerm } = await readPaging(searchParams);
  return <LearnersContainer page={page} searchTerm={searchTerm} />;
}
