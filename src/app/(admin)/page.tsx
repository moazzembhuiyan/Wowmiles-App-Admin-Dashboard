import { PageMeta } from "@/components/layout/page-meta";
import type { Metadata } from "next";
import { DashboardOverview } from "@/features/admin/dashboard/components/dashboard-overview";

export const metadata: Metadata = {
  title: "Overview",
};

export default function Home() {
  return (
    <>
      <PageMeta title="Overview" subtitle="Monday 2 November 2026" />
      <DashboardOverview />
    </>
  );
}
