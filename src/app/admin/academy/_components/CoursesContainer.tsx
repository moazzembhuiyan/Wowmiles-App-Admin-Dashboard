"use client";

import { Plus } from "lucide-react";
import { useMemo } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { LinkButton, PageBody, ServerPager } from "@/components/ui";
import ErrorState from "@/components/shared/ErrorState";
import { Can } from "@/hooks/can";
import { pageInfo, PAGE_LIMIT } from "@/lib/paging";
import { useGetAcademyCountsQuery, useGetCoursesQuery } from "@/redux/api/academyApi";
import { CoursesList } from "./courses-list";
import { toCourse } from "./mappers";

const STATUSES = ["published", "draft", "archived"];

export default function CoursesContainer({ page, searchTerm, status }: { page: number; searchTerm?: string; status?: string }) {
  const s = status?.toLowerCase();
  const courses = useGetCoursesQuery({ page, limit: PAGE_LIMIT, searchTerm, status: s && STATUSES.includes(s) ? s : undefined });
  const counts = useGetAcademyCountsQuery();
  const rows = useMemo(() => courses.currentData?.data.map(toCourse), [courses.currentData]);
  const error = courses.error ?? counts.error;

  return (
    <>
      <PageMeta
        title="Academy"
        subtitle="Courses, quizzes and the miles they pay"
        actions={
          <Can permission="academy.write">
            <LinkButton href="/admin/academy/courses/new">
              <Plus size={16} /> <span className="hidden sm:inline">New course</span>
            </LinkButton>
          </Can>
        }
      />
      {error ? (
        <ErrorState
          error={error}
          onRetry={() => {
            void courses.refetch();
            void counts.refetch();
          }}
        />
      ) : !rows || !counts.data || !courses.currentData ? (
        <PageSkeleton />
      ) : (
        <PageBody>
          <CoursesList rows={rows} counts={counts.data} />
          <ServerPager info={pageInfo(courses.currentData.meta, { page, limit: PAGE_LIMIT }, rows.length)} noun="courses" />
        </PageBody>
      )}
    </>
  );
}
