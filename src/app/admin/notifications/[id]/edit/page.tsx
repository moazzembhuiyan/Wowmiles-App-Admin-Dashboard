import type { Metadata } from "next";
import EditAnnouncementContainer from "../../_components/EditAnnouncementContainer";

export const metadata: Metadata = { title: "Edit announcement" };

export default async function EditAnnouncementPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <EditAnnouncementContainer id={id} />;
}
