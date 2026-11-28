import type { Metadata } from "next";
import { PageMeta } from "@/components/layout/page-meta";
import { VendorDashboard } from "@/features/vendor/dashboard/components/vendor-dashboard";

export const metadata: Metadata = { title: "Dashboard" };

export default function VendorHomePage() {
  return (
    <>
      <PageMeta title="Emirates" subtitle="Airline · 0.5% commission · subscription active" />
      <VendorDashboard />
    </>
  );
}
