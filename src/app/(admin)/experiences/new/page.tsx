import type { Metadata } from "next";
import { PageMeta } from "@/components/layout/page-meta";
import { ProviderForm } from "@/features/admin/experiences/components/provider-form";

export const metadata: Metadata = { title: "Add provider" };

export default function AddProviderPage() {
  return (
    <>
      <PageMeta title="Add provider" subtitle="Who supplies the experiences agents can redeem" />
      <ProviderForm />
    </>
  );
}
