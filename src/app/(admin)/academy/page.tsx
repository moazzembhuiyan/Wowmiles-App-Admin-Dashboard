import { Plus } from "lucide-react";
import { Can } from "@/features/auth/can";
import { PageMeta } from "@/components/layout/page-meta";
import { LinkButton, PageBody } from "@/components/ui";
import { CoursesList } from "@/features/admin/academy/components/courses-list";

export default function AcademyPage() {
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
        <CoursesList />
      </PageBody>
    </>
  );
}
