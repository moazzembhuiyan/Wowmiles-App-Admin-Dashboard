import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import { baseApi, newIdempotencyKey, qs, type ApiResponse } from "./baseApi";

export type ApiCourse = {
  _id: string;
  title: string;
  description?: string;
  category?: string;
  banner?: string;
  duration?: number;
  lessons?: number;
  miles: number;
  totalCompleted?: number;
  partner?: { _id?: string; id?: string; name?: string } | null;
  certifiedBy?: string | null;
  status: "draft" | "published" | "archived";
  modules?: { _id: string }[];
};

export type ApiEnrolment = {
  id: string;
  user: { name: string; agencyName: string | null };
  course: { id: string; title: string | null };
  completedRate: number;
  lectureWatched?: number;
  isComplete: boolean;
};

export type ApiCertificateDefinition = {
  courseId: string;
  course: { title: string };
  enabled: boolean;
  title: string | null;
  validityMonths: number | null;
  issuedBy: string;
  issuedCount: number;
};

export type ApiLesson = {
  id: string;
  moduleId?: string;
  title: string;
  type: string;
  duration?: number;
  passMark?: number;
  attemptsAllowed?: number;
};

export type ApiQuestion = {
  _id: string;
  title: string;
  options: { optionText: string; isCorrect: boolean }[];
  explanation?: string;
};

export type AcademyCounts = { courses: number; learners: number; certificates: number };

type ListQuery = { page: number; limit: number; searchTerm?: string };

export type CourseBody = {
  title: string;
  description?: string;
  category: string;
  banner?: string;
  duration?: number;
  miles: number;
  partner?: string | null;
};

export type LessonBody = {
  module: string;
  title: string;
  type: string;
  duration: number;
  passMark?: number;
  attemptsAllowed?: number;
};

export type QuestionBody = {
  title: string;
  options: { optionLevel: string; optionText: string; isCorrect: boolean }[];
  expectedAnswer: string;
  explanation: string;
};

/** Lessons, quiz and questions of one course share this tag, so any content change refetches them. */
const content = (courseId: string) => ({ type: "academy" as const, id: `content-${courseId}` });

const academyApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getCourses: builder.query<ApiResponse<ApiCourse[]>, ListQuery & { status?: string }>({
      query: (params) => `/courses${qs({ ...params, sort: "-createdAt" })}`,
      providesTags: ["academy"],
    }),
    /** Totals for the Courses / Learners / Certificates tabs. */
    getAcademyCounts: builder.query<AcademyCounts, void>({
      async queryFn(_arg, _api, _extra, fetchWithBQ) {
        const paths = ["/courses", "/enrolled-courses/admin", "/admin/certificate-definitions"];
        const results = await Promise.all(paths.map((p) => fetchWithBQ(`${p}${qs({ limit: 1 })}`)));
        const failed = results.find((r) => r.error);
        if (failed?.error) return { error: failed.error };
        const total = (i: number) => Number((results[i].data as ApiResponse<unknown>)?.meta?.total ?? 0);
        return { data: { courses: total(0), learners: total(1), certificates: total(2) } };
      },
      providesTags: ["academy"],
    }),
    /** Enrolments plus the courses on this page, which give lesson totals and miles. */
    getLearners: builder.query<{ enrolments: ApiResponse<ApiEnrolment[]>; courses: ApiCourse[] }, ListQuery>({
      async queryFn(params, _api, _extra, fetchWithBQ) {
        const res = await fetchWithBQ(`/enrolled-courses/admin${qs(params)}`);
        if (res.error) return { error: res.error as FetchBaseQueryError };
        const enrolments = res.data as ApiResponse<ApiEnrolment[]>;
        // Only the courses on this page are looked up, so the lookup stays small however many learners exist.
        const ids = Array.from(new Set(enrolments.data.map((e) => e.course.id)));
        const found = await Promise.all(ids.map((id) => fetchWithBQ(`/courses/${id}`)));
        const courses = found.flatMap((r) => (r.data ? [(r.data as ApiResponse<ApiCourse>).data] : []));
        return { data: { enrolments, courses } };
      },
      providesTags: ["academy"],
    }),
    getCertificateDefinitions: builder.query<ApiResponse<ApiCertificateDefinition[]>, ListQuery>({
      query: (params) => `/admin/certificate-definitions${qs(params)}`,
      providesTags: ["academy"],
    }),
    getCourse: builder.query<ApiResponse<ApiCourse>, string>({
      query: (id) => `/courses/${id}`,
      providesTags: (_r, _e, id) => [{ type: "academy", id }],
    }),
    getCourseLessons: builder.query<ApiResponse<{ items: ApiLesson[] }>, string>({
      query: (id) => `/courses/${id}/lessons`,
      providesTags: (_r, _e, id) => [content(id)],
    }),
    getQuizQuestions: builder.query<ApiResponse<{ questions: ApiQuestion[] }>, { quizId: string; courseId: string }>({
      query: ({ quizId }) => `/quiz-questions/quiz/${quizId}`,
      providesTags: (_r, _e, { courseId }) => [content(courseId)],
    }),

    createCourse: builder.mutation<ApiResponse<{ _id: string }>, CourseBody>({
      query: (body) => ({ url: "/courses", method: "POST", body }),
      invalidatesTags: ["academy"],
    }),
    updateCourse: builder.mutation<ApiResponse<unknown>, { id: string; body: Partial<CourseBody> }>({
      query: ({ id, body }) => ({ url: `/courses/${id}`, method: "PATCH", body }),
      invalidatesTags: ["academy"],
    }),
    publishCourse: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({ url: `/courses/published/${id}`, method: "PATCH" }),
      invalidatesTags: ["academy"],
    }),
    archiveCourse: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({ url: `/courses/archived/${id}`, method: "PATCH" }),
      invalidatesTags: ["academy"],
    }),
    deleteCourse: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({ url: `/courses/${id}`, method: "DELETE" }),
      invalidatesTags: ["academy"],
    }),
    duplicateCourse: builder.mutation<ApiResponse<unknown>, { id: string; title: string; idempotencyKey?: string }>({
      query: ({ id, title, idempotencyKey }) => ({
        url: `/courses/${id}/duplicate`,
        method: "POST",
        body: { title },
        headers: { "Idempotency-Key": idempotencyKey ?? newIdempotencyKey() },
      }),
      invalidatesTags: ["academy"],
    }),

    createModule: builder.mutation<ApiResponse<{ _id: string }>, { course: string; moduleNo: number; title: string }>({
      query: (body) => ({ url: "/course-content/module", method: "POST", body }),
      invalidatesTags: (_r, _e, { course }) => [content(course)],
    }),
    createLesson: builder.mutation<ApiResponse<{ _id: string }>, { courseId: string; body: LessonBody }>({
      query: ({ body }) => ({ url: "/course-content/lesson", method: "POST", body }),
      invalidatesTags: (_r, _e, { courseId }) => [content(courseId), "academy"],
    }),
    updateLesson: builder.mutation<
      ApiResponse<unknown>,
      { courseId: string; id: string; body: Partial<Omit<LessonBody, "module">> }
    >({
      query: ({ id, body }) => ({ url: `/course-content/lesson/${id}`, method: "PATCH", body }),
      invalidatesTags: (_r, _e, { courseId }) => [content(courseId)],
    }),
    deleteLesson: builder.mutation<ApiResponse<unknown>, { courseId: string; id: string }>({
      query: ({ id }) => ({ url: `/course-content/lesson/${id}`, method: "DELETE" }),
      invalidatesTags: (_r, _e, { courseId }) => [content(courseId), "academy"],
    }),

    createQuestion: builder.mutation<ApiResponse<{ _id: string }>, { courseId: string; body: QuestionBody & { quiz: string } }>({
      query: ({ body }) => ({ url: "/quiz-questions", method: "POST", body }),
      invalidatesTags: (_r, _e, { courseId }) => [content(courseId)],
    }),
    updateQuestion: builder.mutation<ApiResponse<unknown>, { courseId: string; id: string; body: QuestionBody }>({
      query: ({ id, body }) => ({ url: `/quiz-questions/${id}`, method: "PATCH", body }),
      invalidatesTags: (_r, _e, { courseId }) => [content(courseId)],
    }),
    deleteQuestion: builder.mutation<ApiResponse<unknown>, { courseId: string; id: string }>({
      query: ({ id }) => ({ url: `/quiz-questions/${id}`, method: "DELETE" }),
      invalidatesTags: (_r, _e, { courseId }) => [content(courseId)],
    }),

    /** Uploads one public image (the course cover); answers with its URL. */
    uploadAcademyFile: builder.mutation<ApiResponse<{ url: string }>, File>({
      query: (file) => {
        const body = new FormData();
        body.set("file", file);
        return { url: "/upload", method: "POST", body };
      },
    }),
  }),
});

export const {
  useGetCoursesQuery,
  useGetAcademyCountsQuery,
  useGetLearnersQuery,
  useGetCertificateDefinitionsQuery,
  useGetCourseQuery,
  useGetCourseLessonsQuery,
  useGetQuizQuestionsQuery,
  useCreateCourseMutation,
  useUpdateCourseMutation,
  usePublishCourseMutation,
  useArchiveCourseMutation,
  useDeleteCourseMutation,
  useDuplicateCourseMutation,
  useCreateModuleMutation,
  useCreateLessonMutation,
  useUpdateLessonMutation,
  useDeleteLessonMutation,
  useCreateQuestionMutation,
  useUpdateQuestionMutation,
  useDeleteQuestionMutation,
  useUploadAcademyFileMutation,
} = academyApi;
