"use client";

import { useMemo } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { PageBody, ServerPager } from "@/components/ui";
import ErrorState from "@/components/shared/ErrorState";
import { pageInfo, PAGE_LIMIT } from "@/lib/paging";
import { useGetAcademyCountsQuery, useGetLearnersQuery } from "@/redux/api/academyApi";
import { toLearners } from "@/app/admin/academy/_components/mappers";
import { LearnersList } from "./learners-list";

export default function LearnersContainer({ page, searchTerm }: { page: number; searchTerm?: string }) {
  const learners = useGetLearnersQuery({ page, limit: PAGE_LIMIT, searchTerm });
  const counts = useGetAcademyCountsQuery();
  const data = learners.currentData;
  const rows = useMemo(() => (data ? toLearners(data.enrolments.data, data.courses) : null), [data]);
  const error = learners.error ?? counts.error;

  return (
    <>
      <PageMeta title="Learner progress" subtitle="Who has completed what, and what it paid" />
      {error ? (
        <ErrorState
          error={error}
          onRetry={() => {
            void learners.refetch();
            void counts.refetch();
          }}
        />
      ) : !rows || !data || !counts.data ? (
        <PageSkeleton />
      ) : (
        <PageBody>
          <LearnersList learners={rows} counts={counts.data} />
          <ServerPager info={pageInfo(data.enrolments.meta, { page, limit: PAGE_LIMIT }, rows.length)} noun="learners" />
        </PageBody>
      )}
    </>
  );
}
