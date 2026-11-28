import { notFound } from "next/navigation";
import { AgencyReview } from "@/features/admin/agencies/components/agency-review";
import { getAgency } from "@/features/admin/agencies/data/agency";

export default async function AgencyReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const agency = getAgency(id);
  if (!agency) notFound();
  return <AgencyReview agency={agency} />;
}
