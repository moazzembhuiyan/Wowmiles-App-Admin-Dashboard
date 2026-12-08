import type { Metadata } from "next";
import { readParam, readPaging, type SearchParams } from "@/lib/paging";
import CoursesContainer from "./_components/CoursesContainer";

export const metadata: Metadata = { title: "Academy" };

export default async function AcademyPage({ searchParams }: { searchParams: SearchParams }) {
  const { page, searchTerm } = await readPaging(searchParams);
  const status = await readParam(searchParams, "status");
  return <CoursesContainer page={page} searchTerm={searchTerm} status={status} />;
}
