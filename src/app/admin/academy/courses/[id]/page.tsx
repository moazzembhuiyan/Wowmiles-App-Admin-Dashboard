import type { Metadata } from "next";
import CourseEditorContainer from "./_components/CourseEditorContainer";

export const metadata: Metadata = { title: "Course" };

export default async function CoursePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CourseEditorContainer id={id === "new" ? undefined : id} />;
}
