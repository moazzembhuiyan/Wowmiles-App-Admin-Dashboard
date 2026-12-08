import type { Metadata } from "next";
import AgencyReviewContainer from "./_components/AgencyReviewContainer";

export const metadata: Metadata = { title: "Agency" };

export default async function AgencyReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AgencyReviewContainer id={id} />;
}
