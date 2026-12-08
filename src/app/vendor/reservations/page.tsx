import type { Metadata } from "next";
import { readParam, readPaging, type SearchParams } from "@/lib/paging";
import { isReservationTab } from "./_components/mappers";
import { ReservationsContainer } from "./_components/ReservationsContainer";

export const metadata: Metadata = { title: "Reservations" };

export default async function ReservationsPage({ searchParams }: { searchParams: SearchParams }) {
  const raw = await readParam(searchParams, "tab");
  const paging = await readPaging(searchParams);
  return <ReservationsContainer explicitTab={isReservationTab(raw) ? raw : undefined} paging={paging} />;
}
