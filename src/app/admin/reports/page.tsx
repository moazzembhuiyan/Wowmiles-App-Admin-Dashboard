import type { Metadata } from "next";
import ReportsContainer from "./_components/ReportsContainer";

export const metadata: Metadata = { title: "Reports" };

export default function ReportsPage() {
  return <ReportsContainer />;
}
