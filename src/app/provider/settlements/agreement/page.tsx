import type { Metadata } from "next";
import { PageMeta } from "@/components/layout/page-meta";
import { getAgreement } from "@/features/provider/settlements/api";
import { AgreementView } from "@/features/provider/settlements/components/agreement-view";

export const metadata: Metadata = { title: "Agreement" };

export default async function AgreementPage() {
  return (
    <>
      <PageMeta title="Agreement" subtitle="Your commercial terms with Beverly Group" />
      <AgreementView agreement={await getAgreement()} />
    </>
  );
}
