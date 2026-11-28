import { getReports } from "@/features/admin/reports/api";
import { ReportsView } from "@/features/admin/reports/components/reports-view";

export default async function ReportsPage() {
  return <ReportsView {...(await getReports())} />;
}
