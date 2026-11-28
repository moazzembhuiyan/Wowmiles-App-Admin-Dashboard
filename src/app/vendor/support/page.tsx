import type { Metadata } from "next";
import { listRequests } from "@/features/vendor/support/api";
import { RequestList } from "@/features/vendor/support/components/request-list";

export const metadata: Metadata = { title: "Support" };

export default async function SupportPage() {
  return <RequestList requests={await listRequests()} />;
}
