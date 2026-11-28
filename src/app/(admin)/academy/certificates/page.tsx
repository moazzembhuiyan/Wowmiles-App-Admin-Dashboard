import { PageMeta } from "@/components/layout/page-meta";
import { PageBody, ServerPager } from "@/components/ui";
import { readPaging, type SearchParams } from "@/lib/paging";
import { academyCounts, listCertificates } from "@/features/admin/academy/api";
import { CertificatesList } from "@/features/admin/academy/components/certificates-list";

export default async function CertificatesPage({ searchParams }: { searchParams: SearchParams }) {
  const [{ certificates, page }, counts] = await Promise.all([listCertificates(await readPaging(searchParams)), academyCounts()]);
  return (
    <>
      <PageMeta title="Certificates & badges" subtitle="What an agent earns for finishing a course" />
      <PageBody>
        <CertificatesList certificates={certificates} counts={counts} />
        <ServerPager info={page} noun="certificates" />
      </PageBody>
    </>
  );
}
