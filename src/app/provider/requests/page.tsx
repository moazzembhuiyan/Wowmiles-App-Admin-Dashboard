import type { Metadata } from "next";
import { PageMeta } from "@/components/layout/page-meta";
import { RequestList } from "@/features/provider/requests/components/request-list";

export const metadata: Metadata = { title: "Requests" };

export default function ProviderRequestsPage() {
  return (
    <>
      <PageMeta title="Requests" subtitle="Agents have redeemed miles with you — these need your answer" />
      <RequestList />
    </>
  );
}
