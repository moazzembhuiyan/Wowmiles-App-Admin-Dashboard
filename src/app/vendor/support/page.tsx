import type { Metadata } from "next";
import { RequestList } from "@/features/vendor/support/components/request-list";

export const metadata: Metadata = { title: "Support" };

export default function SupportPage() {
  return <RequestList />;
}
