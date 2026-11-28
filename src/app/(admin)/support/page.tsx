import type { Metadata } from "next";
import { PageMeta } from "@/components/layout/page-meta";
import { TicketList } from "@/features/admin/support/components/ticket-list";

export const metadata: Metadata = { title: "Support" };

export default function SupportPage() {
  return (
    <>
      <PageMeta title="Support" subtitle="Requests from agencies and suppliers" />
      <TicketList />
    </>
  );
}
