import type { Metadata } from "next";
import { PageMeta } from "@/components/layout/page-meta";
import { ServerPager } from "@/components/ui";
import { readParam, readPaging, type SearchParams } from "@/lib/paging";
import { listReservations, type ReservationTab } from "@/features/vendor/reservations/api";
import { ReservationList } from "@/features/vendor/reservations/components/reservation-list";

export const metadata: Metadata = { title: "Reservations" };

const TABS: ReservationTab[] = ["awaiting", "confirmed", "rejected", "cancelled"];

export default async function ReservationsPage({ searchParams }: { searchParams: SearchParams }) {
  const raw = await readParam(searchParams, "tab");
  const tab = TABS.find((t) => t === raw) ?? "awaiting";
  const { rows, page, counts } = await listReservations(await readPaging(searchParams), tab);
  return (
    <>
      <PageMeta title="Reservations" subtitle="Agents book on your own site, then register it here for miles" />
      <ReservationList key={`${tab}-${page.page}`} reservations={rows} tab={tab} counts={counts} pager={<ServerPager info={page} noun="reservations" />} />
    </>
  );
}
