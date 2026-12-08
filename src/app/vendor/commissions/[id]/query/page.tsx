import type { Metadata } from "next";
import { QueryContainer } from "../../_components/CommissionsContainers";

export const metadata: Metadata = { title: "Raise a query" };

export default async function RaiseQueryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <QueryContainer id={id} />;
}
