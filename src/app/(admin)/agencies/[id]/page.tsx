import { notFound } from "next/navigation";
import { AgencyReview } from "@/features/admin/agencies/components/agency-review";
import { getAgency } from "@/features/admin/agencies/api";

export default async function AgencyReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const agency = await getAgency(id);
  if (!agency) notFound();
  return <AgencyReview agency={agency} />;
}
