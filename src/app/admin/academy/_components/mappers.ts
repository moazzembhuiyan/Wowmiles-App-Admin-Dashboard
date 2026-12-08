import type { ApiResponse } from "@/redux/api/baseApi";
import type { ApiCertificateDefinition, ApiCourse, ApiEnrolment, ApiLesson, ApiQuestion } from "@/redux/api/academyApi";
import type { Certificate, Course, CourseDetail, CourseStatus, Learner, Lesson, Question } from "./types";

const COURSE_STATUS: Record<ApiCourse["status"], CourseStatus> = { draft: "Draft", published: "Published", archived: "Archived" };

export function toCourse(c: ApiCourse): Course {
  const status = COURSE_STATUS[c.status] ?? "Draft";
  return {
    id: c._id,
    title: c.title,
    partner: c.partner?.name ?? c.certifiedBy ?? "WowMiles",
    category: c.category ?? "",
    description: c.description ?? "",
    lessons: c.lessons ?? 0,
    completions: status === "Draft" ? null : (c.totalCompleted ?? 0),
    miles: c.miles,
    status,
    minutes: c.duration ?? 0,
    cover: c.banner,
  };
}

export function toLearners(enrolments: ApiEnrolment[], courses: ApiCourse[]): Learner[] {
  const byId = new Map(courses.map(toCourse).map((c) => [c.id, c]));
  return enrolments.map((e) => {
    const course = byId.get(e.course.id);
    const total = course?.lessons ?? 0;
    const watched = e.lectureWatched ?? Math.round((e.completedRate / 100) * total);
    return {
      id: e.id,
      name: e.user.name,
      agency: e.user.agencyName ?? "—",
      courseId: e.course.id,
      course: e.course.title ?? course?.title ?? "Removed course",
      progress: total ? `${Math.min(watched, total)} of ${total}` : `${Math.round(e.completedRate)}%`,
      quiz: e.isComplete ? "Passed" : "Not passed",
      miles: e.isComplete ? (course?.miles ?? 0) : 0,
      tone: e.isComplete ? "success" : "warning",
    } satisfies Learner;
  });
}

export function toCertificates(data: ApiCertificateDefinition[]): Certificate[] {
  return data.map((d) => ({
    id: d.courseId,
    name: d.title ?? `${d.course.title} certificate`,
    expiry: d.validityMonths ? `Expires after ${d.validityMonths} months` : "Does not expire",
    courseId: d.courseId,
    course: d.course.title,
    issued: d.issuedCount,
    badge: d.issuedBy,
    status: d.enabled ? "Active" : "Draft",
  }));
}

const KIND: Record<string, Lesson["kind"]> = {
  video: "Video",
  presentation: "Slides",
  article: "Article",
  document: "Document",
  audio: "Audio",
};

export const quizOf = (items: ApiLesson[]) => items.find((l) => l.type === "quiz");

export function toCourseDetail(
  course: ApiCourse,
  lessonData: ApiResponse<{ items: ApiLesson[] }>,
  questionData: ApiResponse<{ questions: ApiQuestion[] }> | undefined,
): CourseDetail {
  const items = lessonData.data?.items ?? [];
  const quiz = quizOf(items);
  const lessons: Lesson[] = items
    .filter((l) => l.type !== "quiz")
    .map((l) => ({ id: l.id, title: l.title, kind: KIND[l.type] ?? "Video", minutes: l.duration ?? 0 }));
  const questions: Question[] = (questionData?.data.questions ?? []).map((q) => ({
    id: q._id,
    text: q.title,
    options: q.options.map((o) => o.optionText),
    correct: Math.max(0, q.options.findIndex((o) => o.isCorrect)),
    explanation: q.explanation ?? "",
  }));
  return {
    course: toCourse(course),
    lessons,
    questions,
    quizId: quiz?.id ?? null,
    moduleId: items[0]?.moduleId ?? course.modules?.[0]?._id ?? null,
    passMark: quiz?.passMark ?? 80,
    attempts: quiz?.attemptsAllowed ?? 2,
  };
}
