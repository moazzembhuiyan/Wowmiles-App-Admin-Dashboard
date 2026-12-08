import type { Metadata } from "next";
import AppealReviewContainer from "../../_components/AppealReviewContainer";

export const metadata: Metadata = { title: "Appeal" };

export default async function AppealPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AppealReviewContainer id={id} />;
}
