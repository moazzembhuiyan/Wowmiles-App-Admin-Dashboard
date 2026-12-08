import type { Metadata } from "next";
import { readPaging, type SearchParams } from "@/lib/paging";
import EventsContainer from "./_components/EventsContainer";

export const metadata: Metadata = { title: "Events" };

export default async function EventsPage({ searchParams }: { searchParams: SearchParams }) {
  const { page, searchTerm } = await readPaging(searchParams);
  return <EventsContainer page={page} searchTerm={searchTerm} />;
}
