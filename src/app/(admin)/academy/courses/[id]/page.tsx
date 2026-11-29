import { getCourseDetail } from "@/features/admin/academy/api";
import { CourseEditor } from "@/features/admin/academy/components/course-editor";
import { listPartnerOptions } from "@/features/admin/vendors/options";

export default async function CoursePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const partners = await listPartnerOptions().catch(() => []);
  if (id === "new") {
    const course = { id: "new", title: "", partner: "", category: "Airline product", description: "", lessons: 0, completions: null, miles: 100, status: "Draft" as const, minutes: 30 };
    return <CourseEditor course={course} isNew partners={partners} />;
  }
  const detail = await getCourseDetail(id);
  return <CourseEditor key={id} course={detail.course} isNew={false} partners={partners} lessons={detail.lessons} questions={detail.questions} passMark={detail.passMark} attempts={detail.attempts} quizId={detail.quizId} moduleId={detail.moduleId} />;
}
