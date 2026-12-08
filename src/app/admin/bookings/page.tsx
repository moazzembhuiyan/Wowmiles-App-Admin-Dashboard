import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { readParam, readPaging, type SearchParams } from "@/lib/paging";
import BookingsContainer from "./_components/BookingsContainer";

export const metadata: Metadata = { title: "Reservations" };

export default async function BookingsPage({ searchParams }: { searchParams: SearchParams }) {
  const tab = await readParam(searchParams, "tab");
  if (tab === "appeals" || tab === "reversals") redirect(`/admin/bookings/${tab}`);
  const paging = await readPaging(searchParams);
  const supplier = await readParam(searchParams, "supplier");
  return <BookingsContainer paging={paging} tab={tab} supplier={supplier} />;
}
