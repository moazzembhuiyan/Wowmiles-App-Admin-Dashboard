"use client";

import {
  useArchiveCourseMutation,
  useCreateCourseMutation,
  useCreateLessonMutation,
  useCreateModuleMutation,
  useCreateQuestionMutation,
  useDeleteCourseMutation,
  useDeleteLessonMutation,
  useDeleteQuestionMutation,
  useDuplicateCourseMutation,
  usePublishCourseMutation,
  useUpdateCourseMutation,
  useUpdateLessonMutation,
  useUpdateQuestionMutation,
  useUploadAcademyFileMutation,
} from "@/redux/api/academyApi";
import { newIdempotencyKey } from "@/redux/api/baseApi";
import { parseApiError } from "@/utils/customMessage";

export type ActionResult<T = undefined> = ({ ok: true } & (T extends undefined ? object : { data: T })) | { ok: false; error: string };

const MESSAGES: Record<string, string> = {
  COURSE_NOT_FOUND: "This course no longer exists.",
  ADMIN_READ_ONLY: "Your role has read-only access.",
  ADMIN_PERMISSION_DENIED: "Your role cannot do this.",
  HTTP_404: "This item no longer exists.",
  HTTP_409: "This was changed by someone else. Refresh and try again.",
};

async function run<T = undefined>(call: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    const data = await call();
    return { ok: true, data } as ActionResult<T>;
  } catch (e) {
    const { code, message } = parseApiError(e);
    return { ok: false, error: MESSAGES[code] ?? message } as ActionResult<T>;
  }
}

export type CourseInput = {
  partner: string;
  partnerChanged: boolean;
  title: string;
  description: string;
  category: string;
  miles: number;
  minutes: number;
  cover: string;
};

const LESSON_TYPE: Record<string, string> = {
  Video: "video",
  Slides: "presentation",
  Article: "article",
  Document: "document",
  Audio: "audio",
  "Webinar recording": "video",
};

export type LessonInput = { title: string; kind: string; minutes: number };
export type QuizSettingsInput = { passMark: number; attempts: number };
export type QuestionInput = { text: string; options: string[]; correct: number; explanation: string };

const optionBody = (q: QuestionInput) => ({
  title: q.text,
  options: q.options.map((text, i) => ({ optionLevel: String.fromCharCode(65 + i), optionText: text, isCorrect: i === q.correct })),
  expectedAnswer: String.fromCharCode(65 + q.correct),
  explanation: q.explanation,
});

/** The academy writes, as `{ ok, data | error }` results. RTK Query refetches the affected lists afterwards. */
export function useAcademyActions() {
  const [publish] = usePublishCourseMutation();
  const [archive] = useArchiveCourseMutation();
  const [remove] = useDeleteCourseMutation();
  const [duplicate] = useDuplicateCourseMutation();
  const [createCourse] = useCreateCourseMutation();
  const [updateCourse] = useUpdateCourseMutation();
  const [createModule] = useCreateModuleMutation();
  const [createLesson] = useCreateLessonMutation();
  const [patchLesson] = useUpdateLessonMutation();
  const [removeLesson] = useDeleteLessonMutation();
  const [createQuestion] = useCreateQuestionMutation();
  const [patchQuestion] = useUpdateQuestionMutation();
  const [removeQuestion] = useDeleteQuestionMutation();
  const [upload] = useUploadAcademyFileMutation();

  /** Lessons are flat in the admin; they live in one module per course, created on first use. */
  const ensureModule = async (courseId: string, moduleId: string | null) => {
    if (moduleId) return moduleId;
    const { data } = await createModule({ course: courseId, moduleNo: 1, title: "Lessons" }).unwrap();
    return data._id;
  };

  const createQuiz = async (courseId: string, moduleId: string | null, settings: QuizSettingsInput) => {
    const mod = await ensureModule(courseId, moduleId);
    const { data } = await createLesson({
      courseId,
      body: { module: mod, type: "quiz", title: "Quiz", duration: 0, passMark: settings.passMark, attemptsAllowed: settings.attempts },
    }).unwrap();
    return { id: data._id, moduleId: mod };
  };

  return {
    publishCourse: (id: string) => run(async () => void (await publish(id).unwrap())),
    archiveCourse: (id: string) => run(async () => void (await archive(id).unwrap())),
    deleteCourse: (id: string) => run(async () => void (await remove(id).unwrap())),
    duplicateCourse: (id: string, title: string) =>
      run(async () => void (await duplicate({ id, title, idempotencyKey: newIdempotencyKey() }).unwrap())),

    saveCourse: (id: string | null, input: CourseInput) =>
      run(async () => {
        if (id) {
          await updateCourse({
            id,
            body: {
              title: input.title,
              description: input.description || undefined,
              category: input.category,
              miles: input.miles,
              banner: input.cover || undefined,
              ...(input.partnerChanged ? { partner: input.partner || null } : {}),
            },
          }).unwrap();
          return id;
        }
        const { data } = await createCourse({
          title: input.title,
          description: input.description || input.title,
          category: input.category,
          banner: input.cover,
          duration: input.minutes,
          miles: input.miles,
          ...(input.partner ? { partner: input.partner } : {}),
        }).unwrap();
        return data._id;
      }),

    addLesson: (courseId: string, moduleId: string | null, input: LessonInput) =>
      run(async () => {
        const mod = await ensureModule(courseId, moduleId);
        const { data } = await createLesson({
          courseId,
          body: { module: mod, title: input.title, type: LESSON_TYPE[input.kind] ?? "video", duration: input.minutes },
        }).unwrap();
        return { id: data._id, moduleId: mod };
      }),
    updateLesson: (courseId: string, lessonId: string, input: LessonInput) =>
      run(async () => {
        await patchLesson({
          courseId,
          id: lessonId,
          body: { title: input.title, type: LESSON_TYPE[input.kind] ?? "video", duration: input.minutes },
        }).unwrap();
      }),
    deleteLesson: (courseId: string, lessonId: string) =>
      run(async () => void (await removeLesson({ courseId, id: lessonId }).unwrap())),

    /** Creates the quiz lesson on first use, otherwise updates its pass mark and attempts. */
    saveQuizSettings: (courseId: string, moduleId: string | null, quizId: string | null, settings: QuizSettingsInput) =>
      run(async () => {
        if (quizId) {
          await patchLesson({ courseId, id: quizId, body: { passMark: settings.passMark, attemptsAllowed: settings.attempts } }).unwrap();
          return { id: quizId, moduleId };
        }
        return createQuiz(courseId, moduleId, settings);
      }),
    /** Adds a question; creates the quiz lesson first when the course has none yet. */
    addQuestion: (courseId: string, moduleId: string | null, quizId: string | null, settings: QuizSettingsInput, q: QuestionInput) =>
      run(async () => {
        const quiz = quizId ? { id: quizId, moduleId } : await createQuiz(courseId, moduleId, settings);
        const { data } = await createQuestion({ courseId, body: { quiz: quiz.id, ...optionBody(q) } }).unwrap();
        return { id: data._id, quizId: quiz.id, moduleId: quiz.moduleId };
      }),
    updateQuestion: (courseId: string, questionId: string, q: QuestionInput) =>
      run(async () => void (await patchQuestion({ courseId, id: questionId, body: optionBody(q) }).unwrap())),
    deleteQuestion: (courseId: string, questionId: string) =>
      run(async () => void (await removeQuestion({ courseId, id: questionId }).unwrap())),

    /** Uploads one public image straight to `POST /upload`; resolves to its URL. */
    uploadImage: (file: File) =>
      run(async () => {
        const res = await upload(file).unwrap();
        if (!res.data?.url) throw { data: { message: "The upload failed. Try again." } };
        return res.data.url;
      }),
  };
}
