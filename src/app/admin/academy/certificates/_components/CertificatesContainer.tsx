"use client";

import { useMemo } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { PageBody, ServerPager } from "@/components/ui";
import ErrorState from "@/components/shared/ErrorState";
import { pageInfo, PAGE_LIMIT } from "@/lib/paging";
import { useGetAcademyCountsQuery, useGetCertificateDefinitionsQuery } from "@/redux/api/academyApi";
import { toCertificates } from "@/app/admin/academy/_components/mappers";
import { CertificatesList } from "./certificates-list";

export default function CertificatesContainer({ page, searchTerm }: { page: number; searchTerm?: string }) {
  const defs = useGetCertificateDefinitionsQuery({ page, limit: PAGE_LIMIT, searchTerm });
  const counts = useGetAcademyCountsQuery();
  const data = defs.currentData;
  const rows = useMemo(() => (data ? toCertificates(data.data) : null), [data]);
  const error = defs.error ?? counts.error;

  return (
    <>
      <PageMeta title="Certificates & badges" subtitle="What an agent earns for finishing a course" />
      {error ? (
        <ErrorState
          error={error}
          onRetry={() => {
            void defs.refetch();
            void counts.refetch();
          }}
        />
      ) : !rows || !data || !counts.data ? (
        <PageSkeleton />
      ) : (
        <PageBody>
          <CertificatesList certificates={rows} counts={counts.data} />
          <ServerPager info={pageInfo(data.meta, { page, limit: PAGE_LIMIT }, rows.length)} noun="certificates" />
        </PageBody>
      )}
    </>
  );
}
