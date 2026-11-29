import { api } from "@/lib/api";
import { pageInfo, type PageInfo, type PageParams } from "@/lib/paging";
import type {
  AcademyCounts,
  Certificate,
  Course,
  CourseDetail,
  CourseStatus,
  Learner,
  Lesson,
  Question,
} from "./types";

type ApiCourse = {
  _id: string;
  title: string;
  description?: string;
  category?: string;
  banner?: string;
  duration?: number;
  lessons?: number;
  miles: number;
  totalCompleted?: number;
  partner?: { name?: string } | null;
  certifiedBy?: string | null;
  status: "draft" | "published" | "archived";
  modules?: { _id: string }[];
};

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

export async function listCourses(paging: PageParams, status?: string): Promise<{ rows: Course[]; page: PageInfo }> {
  const { data, meta } = await api<ApiCourse[]>("/courses", { query: { ...paging, sort: "-createdAt", status } });
  return { rows: data.map(toCourse), page: pageInfo(meta, paging, data.length) };
}

export async function academyCounts(): Promise<AcademyCounts> {
  const [c, l, k] = await Promise.all([
    api<unknown[]>("/courses", { query: { limit: 1 } }),
    api<unknown[]>("/enrolled-courses/admin", { query: { limit: 1 } }),
    api<unknown[]>("/admin/certificate-definitions", { query: { limit: 1 } }),
  ]);
  const total = (m: Record<string, unknown> | undefined) => Number(m?.total ?? 0);
  return { courses: total(c.meta), learners: total(l.meta), certificates: total(k.meta) };
}

type ApiEnrolment = {
  id: string;
  user: { name: string; agencyName: string | null };
  course: { id: string; title: string | null };
  completedRate: number;
  lectureWatched?: number;
  isComplete: boolean;
};

export async function listLearners(paging: PageParams): Promise<{ learners: Learner[]; page: PageInfo }> {
  const { data, meta } = await api<ApiEnrolment[]>("/enrolled-courses/admin", { query: { ...paging } });
  // Only the courses on this page are looked up, so the lookup stays small however many learners exist.
  const ids = Array.from(new Set(data.map((e) => e.course.id)));
  const found = await Promise.all(ids.map((id) => api<ApiCourse>(`/courses/${id}`).then((r) => toCourse(r.data), () => null)));
  const byId = new Map(found.filter((c): c is Course => c !== null).map((c) => [c.id, c]));
  const learners = data.map((e) => {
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
  return { learners, page: pageInfo(meta, paging, data.length) };
}

type ApiDefinition = {
  courseId: string;
  course: { title: string };
  enabled: boolean;
  title: string | null;
  validityMonths: number | null;
  issuedBy: string;
  issuedCount: number;
};

export async function listCertificates(paging: PageParams): Promise<{ certificates: Certificate[]; page: PageInfo }> {
  const { data, meta } = await api<ApiDefinition[]>("/admin/certificate-definitions", { query: { ...paging } });
  const certificates = data.map((d) => ({
    id: d.courseId,
    name: d.title ?? `${d.course.title} certificate`,
    expiry: d.validityMonths ? `Expires after ${d.validityMonths} months` : "Does not expire",
    courseId: d.courseId,
    course: d.course.title,
    issued: d.issuedCount,
    badge: d.issuedBy,
    status: d.enabled ? "Active" : "Draft",
  })) as Certificate[];
  return { certificates, page: pageInfo(meta, paging, data.length) };
}

type ApiLesson = { id: string; moduleId?: string; title: string; type: string; duration?: number };
type ApiQuestion = { _id: string; title: string; options: { optionText: string; isCorrect: boolean }[]; explanation?: string };

const KIND: Record<string, Lesson["kind"]> = {
  video: "Video",
  presentation: "Slides",
  article: "Article",
  document: "Document",
  audio: "Audio",
};

export async function getCourseDetail(id: string): Promise<CourseDetail> {
  const [{ data: course }, { data: lessonData }] = await Promise.all([
    api<ApiCourse>(`/courses/${id}`),
    api<{ items: (ApiLesson & { passMark?: number; attemptsAllowed?: number })[] }>(`/courses/${id}/lessons`),
  ]);
  const items = lessonData?.items ?? [];
  const quiz = items.find((l) => l.type === "quiz");
  const lessons: Lesson[] = items
    .filter((l) => l.type !== "quiz")
    .map((l) => ({ id: l.id, title: l.title, kind: KIND[l.type] ?? "Video", minutes: l.duration ?? 0 }));
  let questions: Question[] = [];
  if (quiz) {
    const { data } = await api<{ questions: ApiQuestion[] }>(`/quiz-questions/quiz/${quiz.id}`);
    questions = data.questions.map((q) => ({
      id: q._id,
      text: q.title,
      options: q.options.map((o) => o.optionText),
      correct: Math.max(0, q.options.findIndex((o) => o.isCorrect)),
      explanation: q.explanation ?? "",
    }));
  }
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
