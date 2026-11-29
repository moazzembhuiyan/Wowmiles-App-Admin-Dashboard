"use server";

import { runAction } from "@/features/admin/action-kit";
import { api, newIdempotencyKey } from "@/lib/api";

const MESSAGES: Record<string, string> = {
  COURSE_NOT_FOUND: "This course no longer exists.",
};

const PATHS = ["/academy"];

export async function publishCourse(id: string) {
  return runAction(() => api(`/courses/published/${id}`, { method: "PATCH" }), PATHS, MESSAGES);
}

export async function archiveCourse(id: string) {
  return runAction(() => api(`/courses/archived/${id}`, { method: "PATCH" }), PATHS, MESSAGES);
}

export async function deleteCourse(id: string) {
  return runAction(() => api(`/courses/${id}`, { method: "DELETE" }), PATHS, MESSAGES);
}

export async function duplicateCourse(id: string, title: string) {
  return runAction(
    () => api(`/courses/${id}/duplicate`, { method: "POST", body: { title }, idempotencyKey: newIdempotencyKey() }),
    PATHS,
    MESSAGES,
  );
}

export type CourseInput = { partner: string; partnerChanged: boolean; title: string; description: string; category: string; miles: number; minutes: number; cover: string };

export async function saveCourse(id: string | null, input: CourseInput) {
  return runAction(
    async () => {
      if (id) {
        await api(`/courses/${id}`, {
          method: "PATCH",
          body: { title: input.title, description: input.description || undefined, category: input.category, miles: input.miles, banner: input.cover || undefined, ...(input.partnerChanged ? { partner: input.partner || null } : {}) },
        });
        return id;
      }
      const { data } = await api<{ _id: string }>("/courses", {
        method: "POST",
        body: {
          title: input.title,
          description: input.description || input.title,
          category: input.category,
          banner: input.cover,
          duration: input.minutes,
          miles: input.miles,
          ...(input.partner ? { partner: input.partner } : {}),
        },
      });
      return data._id;
    },
    PATHS,
    MESSAGES,
  );
}

const LESSON_TYPE: Record<string, string> = { Video: "video", Slides: "presentation", Article: "article", Document: "document", Audio: "audio", "Webinar recording": "video" };

export type LessonInput = { title: string; kind: string; minutes: number };

/** Lessons are flat in the admin; they live in one module per course, created on first use. */
export async function addLesson(courseId: string, moduleId: string | null, input: LessonInput) {
  return runAction(
    async () => {
      let mod = moduleId;
      if (!mod) {
        const { data } = await api<{ _id: string }>("/course-content/module", { method: "POST", body: { course: courseId, moduleNo: 1, title: "Lessons" } });
        mod = data._id;
      }
      const { data } = await api<{ _id: string }>("/course-content/lesson", {
        method: "POST",
        body: { module: mod, title: input.title, type: LESSON_TYPE[input.kind] ?? "video", duration: input.minutes },
      });
      return { id: data._id, moduleId: mod };
    },
    PATHS,
    MESSAGES,
  );
}

export async function updateLesson(lessonId: string, input: LessonInput) {
  return runAction(
    () => api(`/course-content/lesson/${lessonId}`, { method: "PATCH", body: { title: input.title, type: LESSON_TYPE[input.kind] ?? "video", duration: input.minutes } }),
    PATHS,
    MESSAGES,
  );
}

export async function deleteLesson(lessonId: string) {
  return runAction(() => api(`/course-content/lesson/${lessonId}`, { method: "DELETE" }), PATHS, MESSAGES);
}

export type QuizSettingsInput = { passMark: number; attempts: number };

async function createQuiz(courseId: string, moduleId: string | null, settings: QuizSettingsInput) {
  let mod = moduleId;
  if (!mod) {
    const { data } = await api<{ _id: string }>("/course-content/module", { method: "POST", body: { course: courseId, moduleNo: 1, title: "Lessons" } });
    mod = data._id;
  }
  const { data } = await api<{ _id: string }>("/course-content/lesson", {
    method: "POST",
    body: { module: mod, type: "quiz", title: "Quiz", duration: 0, passMark: settings.passMark, attemptsAllowed: settings.attempts },
  });
  return { id: data._id, moduleId: mod };
}

/** Creates the quiz lesson on first use, otherwise updates its pass mark and attempts. */
export async function saveQuizSettings(courseId: string, moduleId: string | null, quizId: string | null, settings: QuizSettingsInput) {
  return runAction(
    async () => {
      if (quizId) {
        await api(`/course-content/lesson/${quizId}`, { method: "PATCH", body: { passMark: settings.passMark, attemptsAllowed: settings.attempts } });
        return { id: quizId, moduleId };
      }
      return createQuiz(courseId, moduleId, settings);
    },
    PATHS,
    MESSAGES,
  );
}

export type QuestionInput = { text: string; options: string[]; correct: number; explanation: string };

const optionBody = (q: QuestionInput) => ({
  title: q.text,
  options: q.options.map((text, i) => ({ optionLevel: String.fromCharCode(65 + i), optionText: text, isCorrect: i === q.correct })),
  expectedAnswer: String.fromCharCode(65 + q.correct),
  explanation: q.explanation,
});

/** Adds a question; creates the quiz lesson first when the course has none yet. */
export async function addQuestion(courseId: string, moduleId: string | null, quizId: string | null, settings: QuizSettingsInput, q: QuestionInput) {
  return runAction(
    async () => {
      const quiz = quizId ? { id: quizId, moduleId } : await createQuiz(courseId, moduleId, settings);
      const { data } = await api<{ _id: string }>("/quiz-questions", { method: "POST", body: { quiz: quiz.id, ...optionBody(q) } });
      return { id: data._id, quizId: quiz.id, moduleId: quiz.moduleId };
    },
    PATHS,
    MESSAGES,
  );
}

export async function updateQuestion(questionId: string, q: QuestionInput) {
  return runAction(() => api(`/quiz-questions/${questionId}`, { method: "PATCH", body: optionBody(q) }), PATHS, MESSAGES);
}

export async function deleteQuestion(questionId: string) {
  return runAction(() => api(`/quiz-questions/${questionId}`, { method: "DELETE" }), PATHS, MESSAGES);
}
