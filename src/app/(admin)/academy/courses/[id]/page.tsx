import { notFound } from "next/navigation";
import { CourseEditor } from "@/features/admin/academy/components/course-editor";
import { courses } from "@/features/admin/academy/data/academy";

export default async function CoursePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const course =
    id === "new"
      ? { id: "new", title: "", partner: "Emirates", category: "Airline product", description: "", lessons: 0, completions: null, miles: 100, status: "Draft" as const, minutes: 30 }
      : courses.find((c) => c.id === id);
  if (!course) notFound();
  return <CourseEditor course={course} isNew={id === "new"} />;
}
