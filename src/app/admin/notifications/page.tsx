import type { Metadata } from "next";
import { Suspense } from "react";
import { readPaging, type SearchParams } from "@/lib/paging";
import NotificationsContainer from "./_components/NotificationsContainer";

export const metadata: Metadata = { title: "Notifications" };

export default async function NotificationsPage({ searchParams }: { searchParams: SearchParams }) {
  const paging = await readPaging(searchParams);
  return (
    <Suspense>
      <NotificationsContainer paging={paging} />
    </Suspense>
  );
}
