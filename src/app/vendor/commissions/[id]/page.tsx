import type { Metadata } from "next";
import { StatementContainer } from "../_components/CommissionsContainers";

export const metadata: Metadata = { title: "Statement" };

export default async function StatementPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <StatementContainer id={id} />;
}
