import { getCourseDetail } from "@/features/admin/academy/api";
import { CourseEditor } from "@/features/admin/academy/components/course-editor";

export default async function CoursePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (id === "new") {
    const course = { id: "new", title: "", partner: "Emirates", category: "Airline product", description: "", lessons: 0, completions: null, miles: 100, status: "Draft" as const, minutes: 30 };
    return <CourseEditor course={course} isNew />;
  }
  const detail = await getCourseDetail(id);
  return <CourseEditor key={id} course={detail.course} isNew={false} lessons={detail.lessons} questions={detail.questions} passMark={detail.passMark} attempts={detail.attempts} />;
}
