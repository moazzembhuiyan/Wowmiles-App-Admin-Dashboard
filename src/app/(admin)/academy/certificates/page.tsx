import { PageMeta } from "@/components/layout/page-meta";
import { PageBody } from "@/components/ui";
import { CertificatesList } from "@/features/admin/academy/components/certificates-list";

export default function CertificatesPage() {
  return (
    <>
      <PageMeta title="Certificates & badges" subtitle="What an agent earns for finishing a course" />
      <PageBody>
        <CertificatesList />
      </PageBody>
    </>
  );
}
