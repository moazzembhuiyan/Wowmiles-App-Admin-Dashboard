import type { Metadata } from "next";
import { PageMeta } from "@/components/layout/page-meta";
import { ReversalList } from "@/features/admin/bookings/components/reversal-list";

export const metadata: Metadata = { title: "Reversals" };

export default function ReversalsPage() {
  return (
    <>
      <PageMeta title="Reversals" subtitle="Cancelled bookings where miles go back to the supplier" />
      <ReversalList />
    </>
  );
}
