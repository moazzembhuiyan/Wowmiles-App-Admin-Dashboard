import { notFound } from "next/navigation";
import { ConsultantDetail } from "@/features/admin/agencies/components/consultant-detail";
import { getConsultant } from "@/features/admin/agencies/api";

export default async function ConsultantDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const consultant = await getConsultant(id);
  if (!consultant) notFound();
  return <ConsultantDetail consultant={consultant} />;
}
