import type { Metadata } from "next";
import { getReports } from "@/features/admin/reports/api";
import { ReportsView } from "@/features/admin/reports/components/reports-view";

export const metadata: Metadata = { title: "Reports" };

export default async function ReportsPage() {
  return <ReportsView {...(await getReports())} />;
}
