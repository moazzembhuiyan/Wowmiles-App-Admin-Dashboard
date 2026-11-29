"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { saveCourse } from "@/features/admin/academy/actions";
import { PageMeta } from "@/components/layout/page-meta";
import { Button, FormActionBar, LinkButton, PageBody, Segmented, useToast } from "@/components/ui";
import { CourseDetailsTab, type CourseErrors, type CourseForm } from "@/features/admin/academy/components/course-details-tab";
import { CourseLessonsTab } from "@/features/admin/academy/components/course-lessons-tab";
import { CourseQuizTab, type QuizSettings } from "@/features/admin/academy/components/course-quiz-tab";
import type { Course, Lesson, Question } from "@/features/admin/academy/types";
import type { PartnerOption } from "@/features/admin/vendors/options";

type Tab = "Details" | "Lessons" | "Quiz";
const TABS: { label: Tab }[] = [{ label: "Details" }, { label: "Lessons" }, { label: "Quiz" }];
const SAVE_LABEL: Record<Tab, string> = { Details: "Save course", Lessons: "Save lessons", Quiz: "Save quiz" };
const SAVED_MESSAGE: Record<Tab, string> = { Details: "Course saved", Lessons: "Lessons saved", Quiz: "Quiz saved" };

type EditorProps = {
  course: Course;
  isNew: boolean;
  lessons?: Lesson[];
  questions?: Question[];
  passMark?: number;
  attempts?: number;
  partners?: PartnerOption[];
};

export function CourseEditor({ course, isNew, lessons: initialLessons = [], questions: initialQuestions = [], passMark = 80, attempts = 2, partners = [] }: EditorProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [tab, setTab] = useState<Tab>("Details");
  const initialPartner = partners.find((p) => p.name === course.partner)?.id ?? "";
  const [form, setForm] = useState<CourseForm>({
    title: course.title,
    partner: initialPartner,
    category: course.category,
    description: course.description,
    cover: course.cover ?? "",
    minutes: `${course.minutes} minutes`,
    miles: String(course.miles),
  });
  const [errors, setErrors] = useState<CourseErrors>({});
  const [serverError, setServerError] = useState("");
  const [lessons, setLessons] = useState<Lesson[]>(initialLessons);
  const [questions, setQuestions] = useState<Question[]>(initialQuestions);
  const [quiz, setQuiz] = useState<QuizSettings>({ passMark: String(passMark), attempts: String(attempts) });
  const { toast, show } = useToast();

  const setField = (key: keyof CourseForm, value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const status = isNew ? "Draft" : course.status;
  const title = form.title || "New course";
  const totalMinutes = lessons.reduce((sum, l) => sum + l.minutes, 0);
  const subtitle = {
    Details: isNew ? "Draft · not saved yet" : status,
    Lessons: `${status} · ${lessons.length} lessons · ${totalMinutes || course.minutes} minutes`,
    Quiz: `${status} · ${questions.length} questions · pass at ${quiz.passMark}%`,
  }[tab];

  const save = async () => {
    if (tab !== "Details") return show("Lessons and quizzes are edited from the course content tools, not saved here yet");
    const next: CourseErrors = {};
    if (!form.title.trim()) next.title = "Give the course a title agents will recognise.";
    if (!form.cover.trim()) next.cover = "Upload a cover image before saving the course.";
    if (form.miles === "") next.miles = "Enter the miles this course pays, or 0.";
    setErrors(next);
    setServerError("");
    if (Object.keys(next).length) return;
    setPending(true);
    const res = await saveCourse(isNew ? null : course.id, {
      partner: form.partner,
      partnerChanged: form.partner !== initialPartner,
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category,
      miles: Number(form.miles) || 0,
      minutes: parseInt(form.minutes, 10) || 0,
      cover: form.cover,
    });
    setPending(false);
    if (!res.ok) return setServerError(res.error);
    show(SAVED_MESSAGE[tab]);
    if (isNew) router.push(`/academy/courses/${res.data}`);
    else router.refresh();
  };

  return (
    <>
      <PageMeta title={title} subtitle={subtitle} />
      <PageBody className="!pb-6">
        {serverError && (
          <div role="alert" className="rounded-xl bg-error-subtle px-4 py-3.5 text-[14px] text-error-ink">
            {serverError}
          </div>
        )}
        <Segmented items={TABS} value={tab} onChange={setTab} />
        {tab === "Details" && <CourseDetailsTab form={form} errors={errors} partners={partners} onChange={setField} />}
        {tab === "Lessons" && <CourseLessonsTab lessons={lessons} onChange={setLessons} />}
        {tab === "Quiz" && (
          <CourseQuizTab
            courseTitle={title}
            miles={form.miles}
            questions={questions}
            onQuestionsChange={setQuestions}
            settings={quiz}
            onSettingsChange={setQuiz}
            onNotify={show}
          />
        )}
      </PageBody>

      <FormActionBar>
        <LinkButton href="/academy" variant="secondary" size="lg">
          Cancel
        </LinkButton>
        <Button variant="primary" size="lg" pending={pending} onClick={save}>
          {SAVE_LABEL[tab]}
        </Button>
      </FormActionBar>
      {toast}
    </>
  );
}
