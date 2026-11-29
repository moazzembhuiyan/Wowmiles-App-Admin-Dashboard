import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { Can } from "@/features/auth/can";
import { PageMeta } from "@/components/layout/page-meta";
import { LinkButton, PageBody, ServerPager } from "@/components/ui";
import { readParam, readPaging, type SearchParams } from "@/lib/paging";
import { academyCounts, listCourses } from "@/features/admin/academy/api";
import { CoursesList } from "@/features/admin/academy/components/courses-list";

export const metadata: Metadata = { title: "Academy" };

export default async function AcademyPage({ searchParams }: { searchParams: SearchParams }) {
  const status = (await readParam(searchParams, "status"))?.toLowerCase();
  const [{ rows, page }, counts] = await Promise.all([
    listCourses(await readPaging(searchParams), ["published", "draft", "archived"].includes(status ?? "") ? status : undefined),
    academyCounts(),
  ]);
  return (
    <>
      <PageMeta
        title="Academy"
        subtitle="Courses, quizzes and the miles they pay"
        actions={
          <Can permission="academy.write">
            <LinkButton href="/academy/courses/new">
              <Plus size={16} /> <span className="hidden sm:inline">New course</span>
            </LinkButton>
          </Can>
        }
      />
      <PageBody>
        <CoursesList rows={rows} counts={counts} />
        <ServerPager info={page} noun="courses" />
      </PageBody>
    </>
  );
}
