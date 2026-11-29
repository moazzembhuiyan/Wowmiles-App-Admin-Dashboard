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
