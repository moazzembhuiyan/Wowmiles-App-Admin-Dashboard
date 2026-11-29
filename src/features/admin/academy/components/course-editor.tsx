"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { archiveCourse, publishCourse, saveCourse } from "@/features/admin/academy/actions";
import { PageMeta } from "@/components/layout/page-meta";
import { Button, Callout, FormActionBar, LinkButton, PageBody, Segmented, useToast } from "@/components/ui";
import { CourseDetailsTab, type CourseErrors, type CourseForm } from "@/features/admin/academy/components/course-details-tab";
import { CourseLessonsTab } from "@/features/admin/academy/components/course-lessons-tab";
import { CourseQuizTab, type QuizSettings } from "@/features/admin/academy/components/course-quiz-tab";
import type { Course, Lesson, Question } from "@/features/admin/academy/types";
import type { PartnerOption } from "@/features/admin/vendors/options";

type Tab = "Details" | "Lessons" | "Quiz";
const TABS: { label: Tab }[] = [{ label: "Details" }, { label: "Lessons" }, { label: "Quiz" }];

type EditorProps = {
  course: Course;
  isNew: boolean;
  lessons?: Lesson[];
  questions?: Question[];
  passMark?: number;
  attempts?: number;
  partners?: PartnerOption[];
  quizId?: string | null;
  moduleId?: string | null;
};

export function CourseEditor({ course, isNew, lessons: initialLessons = [], questions: initialQuestions = [], passMark = 80, attempts = 2, partners = [], quizId: initialQuizId = null, moduleId: initialModuleId = null }: EditorProps) {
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
  const [quizId, setQuizId] = useState<string | null>(initialQuizId);
  const [moduleId, setModuleId] = useState<string | null>(initialModuleId);
  const [status, setStatus] = useState(course.status);
  const [statusPending, setStatusPending] = useState(false);
  const formRef = useRef<HTMLDivElement>(null);
  const { toast, show } = useToast();

  // Bring the first validation error into view and focus its control, so a failed save is never silent.
  useEffect(() => {
    if (tab !== "Details" || !Object.values(errors).some(Boolean)) return;
    const alert = formRef.current?.querySelector('[role="alert"]');
    if (!alert) return;
    alert.scrollIntoView({ block: "center", behavior: "smooth" });
    alert.closest("label")?.querySelector<HTMLElement>("input, textarea, select")?.focus({ preventScroll: true });
  }, [errors, tab]);

  const setField = (key: keyof CourseForm, value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const title = form.title || "New course";
  const totalMinutes = lessons.reduce((sum, l) => sum + l.minutes, 0);
  const subtitle = {
    Details: isNew ? "Draft · not saved yet" : status,
    Lessons: `${status} · ${lessons.length} lessons · ${totalMinutes || course.minutes} minutes`,
    Quiz: `${status} · ${questions.length} questions · pass at ${quiz.passMark}%`,
  }[tab];

  const save = async () => {
    const next: CourseErrors = {};
    if (!form.title.trim()) next.title = "Enter a course title.";
    if (!form.description.trim()) next.description = "Enter a description.";
    if (!form.cover.trim()) next.cover = "Upload a cover image. The backend requires one for every course.";
    if (form.miles === "") next.miles = "Enter the miles this course pays, or 0.";
    setErrors(next);
    setServerError("");
    if (Object.keys(next).length) {
      setServerError("This course cannot be saved yet. Fix the highlighted fields below.");
      return;
    }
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
    show("Course saved");
    if (isNew) router.push(`/academy/courses/${res.data}`);
    else router.refresh();
  };

  const changeStatus = async () => {
    const publishing = status !== "Published";
    setStatusPending(true);
    setServerError("");
    const res = await (publishing ? publishCourse(course.id) : archiveCourse(course.id));
    setStatusPending(false);
    if (!res.ok) return setServerError(res.error);
    setStatus(publishing ? "Published" : "Archived");
    show(publishing ? "Course published" : "Course archived");
    router.refresh();
  };

  const needsSave = isNew && tab !== "Details";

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
        {needsSave && (
          <Callout tone="info" title="Save the course details first">
            Lessons and quiz questions are stored against the course, so they open once the course exists. Go to Details, fill in the required fields and click Save course.
          </Callout>
        )}
        {tab === "Details" && (
          <div ref={formRef}>
            <CourseDetailsTab form={form} errors={errors} partners={partners} onChange={setField} />
          </div>
        )}
        {tab === "Lessons" && !isNew && (
          <CourseLessonsTab courseId={course.id} moduleId={moduleId} lessons={lessons} onChange={setLessons} onModule={setModuleId} onNotify={show} />
        )}
        {tab === "Quiz" && !isNew && (
          <CourseQuizTab
            courseId={course.id}
            moduleId={moduleId}
            quizId={quizId}
            onQuiz={(m, q) => {
              if (m) setModuleId(m);
              setQuizId(q);
            }}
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
          {isNew ? "Cancel" : "Back to courses"}
        </LinkButton>
        {!isNew && (
          <Button size="lg" pending={statusPending} onClick={changeStatus}>
            {status === "Published" ? "Archive course" : "Publish course"}
          </Button>
        )}
        {tab === "Details" && (
          <Button variant="primary" size="lg" pending={pending} onClick={save}>
            Save course
          </Button>
        )}
      </FormActionBar>
      {toast}
    </>
  );
}
