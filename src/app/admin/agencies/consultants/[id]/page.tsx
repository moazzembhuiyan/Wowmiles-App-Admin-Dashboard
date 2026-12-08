import type { Metadata } from "next";
import ConsultantDetailContainer from "./_components/ConsultantDetailContainer";

export const metadata: Metadata = { title: "Consultant" };

export default async function ConsultantDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ConsultantDetailContainer id={id} />;
}
