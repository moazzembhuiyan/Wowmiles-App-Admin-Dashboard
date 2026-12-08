"use client";

import { useState } from "react";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { RouteNotFound } from "@/components/layout/route-states";
import ErrorState from "@/components/shared/ErrorState";
import { useGetCourseLessonsQuery, useGetCourseQuery, useGetQuizQuestionsQuery } from "@/redux/api/academyApi";
import { toPartnerOptions, useGetVendorPartnerOptionsQuery } from "@/redux/api/vendorsApi";
import { quizOf, toCourseDetail } from "@/app/admin/academy/_components/mappers";
import type { Course, CourseDetail } from "@/app/admin/academy/_components/types";
import { CourseEditor } from "./course-editor";

const NEW_COURSE: Course = {
  id: "new",
  title: "",
  partner: "",
  category: "Airline product",
  description: "",
  lessons: 0,
  completions: null,
  miles: 100,
  status: "Draft",
  minutes: 30,
};

const isNotFound = (error: unknown) => {
  const s = (error as { status?: unknown } | undefined)?.status;
  return s === 404 || s === 400;
};

/** `id` absent = new course. The editor keeps its own state after the first load, as it did before. */
export default function CourseEditorContainer({ id }: { id?: string }) {
  // A failed partner list falls back to no options, as before.
  const partners = useGetVendorPartnerOptionsQuery();
  const course = useGetCourseQuery(id ?? "", { skip: !id });
  const lessons = useGetCourseLessonsQuery(id ?? "", { skip: !id });
  const quiz = lessons.data ? quizOf(lessons.data.data?.items ?? []) : undefined;
  const questions = useGetQuizQuestionsQuery({ quizId: quiz?.id ?? "", courseId: id ?? "" }, { skip: !quiz });

  // Freeze the first complete load: later refetches (after a lesson or question write) must not remount the editor.
  const [detail, setDetail] = useState<CourseDetail | null>(null);
  const loaded = !!course.data && !!lessons.data && (!quiz || !!questions.data);
  if (id && !detail && loaded && course.data && lessons.data) {
    setDetail(toCourseDetail(course.data.data, lessons.data, questions.data));
  }

  if (partners.isLoading) return <PageSkeleton />;
  const options = toPartnerOptions(partners.data?.data);
  if (!id) return <CourseEditor course={NEW_COURSE} isNew partners={options} />;

  const error = course.error ?? lessons.error ?? questions.error;
  if (!detail && error) {
    if (isNotFound(course.error)) return <RouteNotFound homeHref="/admin/academy" homeLabel="All courses" />;
    return (
      <ErrorState
        error={error}
        onRetry={() => {
          void course.refetch();
          void lessons.refetch();
          if (quiz) void questions.refetch();
        }}
      />
    );
  }
  if (!detail) return <PageSkeleton />;

  return (
    <CourseEditor
      key={id}
      course={detail.course}
      isNew={false}
      partners={options}
      lessons={detail.lessons}
      questions={detail.questions}
      passMark={detail.passMark}
      attempts={detail.attempts}
      quizId={detail.quizId}
      moduleId={detail.moduleId}
    />
  );
}
