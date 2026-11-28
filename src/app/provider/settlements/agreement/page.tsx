import type { Metadata } from "next";
import { PageMeta } from "@/components/layout/page-meta";
import { AgreementView } from "@/features/provider/settlements/components/agreement-view";

export const metadata: Metadata = { title: "Agreement" };

export default function AgreementPage() {
  return (
    <>
      <PageMeta title="Agreement" subtitle="Your commercial terms with Beverly Group" />
      <AgreementView />
    </>
  );
}
