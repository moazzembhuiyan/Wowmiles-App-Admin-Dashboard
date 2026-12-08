import type { Metadata } from "next";
import CourseEditorContainer from "../[id]/_components/CourseEditorContainer";

export const metadata: Metadata = { title: "New course" };

export default function NewCoursePage() {
  return <CourseEditorContainer />;
}
