import { notFound } from "next/navigation";
import { ConsultantDetail } from "@/features/admin/agencies/components/consultant-detail";
import { getConsultant } from "@/features/admin/agencies/data/consultant";

export default async function ConsultantDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const consultant = getConsultant(id);
  if (!consultant) notFound();
  return <ConsultantDetail consultant={consultant} />;
}
