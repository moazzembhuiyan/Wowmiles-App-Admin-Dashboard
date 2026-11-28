import { PageMeta } from "@/components/layout/page-meta";
import type { Metadata } from "next";
import { getDashboard } from "@/features/admin/dashboard/api";
import { DashboardOverview } from "@/features/admin/dashboard/components/dashboard-overview";

export const metadata: Metadata = {
  title: "Overview",
};

export default async function Home() {
  const data = await getDashboard();
  const today = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date());
  return (
    <>
      <PageMeta title="Overview" subtitle={today} />
      <DashboardOverview {...data} />
    </>
  );
}
