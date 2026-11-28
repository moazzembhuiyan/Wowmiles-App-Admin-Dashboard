import type { Metadata } from "next";
import { PageMeta } from "@/components/layout/page-meta";
import { ServiceImport } from "@/features/vendor/services/components/service-import";

export const metadata: Metadata = { title: "Import services" };

export default function ImportServicesPage() {
  return (
    <>
      <PageMeta title="Import services" subtitle="Load a fare or rate sheet instead of adding one at a time" />
      <ServiceImport />
    </>
  );
}
