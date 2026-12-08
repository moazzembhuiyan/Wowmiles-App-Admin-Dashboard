import type { Metadata } from "next";
import { RedemptionContainer } from "../../_components/redemption-container";

export const metadata: Metadata = { title: "Redemption" };

export default async function RedemptionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <RedemptionContainer id={id} />;
}
