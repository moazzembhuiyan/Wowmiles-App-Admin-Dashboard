import type { Metadata } from "next";
import { EditRewardContainer } from "../../_components/edit-reward-container";

export const metadata: Metadata = { title: "Edit reward" };

export default async function EditRewardPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <EditRewardContainer id={id} />;
}
