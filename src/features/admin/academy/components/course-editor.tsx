"use client";

import { useState } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { Button, FormActionBar, LinkButton, PageBody, Segmented, useToast } from "@/components/ui";
import { CourseDetailsTab, type CourseForm } from "@/features/admin/academy/components/course-details-tab";
import { CourseLessonsTab } from "@/features/admin/academy/components/course-lessons-tab";
import { CourseQuizTab, type QuizSettings } from "@/features/admin/academy/components/course-quiz-tab";
import { lessonsFor, questionsFor, type Course, type Lesson, type Question } from "@/features/admin/academy/data/academy";

type Tab = "Details" | "Lessons" | "Quiz";
const TABS: { label: Tab }[] = [{ label: "Details" }, { label: "Lessons" }, { label: "Quiz" }];
const SAVE_LABEL: Record<Tab, string> = { Details: "Save course", Lessons: "Save lessons", Quiz: "Save quiz" };
const SAVED_MESSAGE: Record<Tab, string> = { Details: "Course saved", Lessons: "Lessons saved", Quiz: "Quiz saved" };

export function CourseEditor({ course, isNew }: { course: Course; isNew: boolean }) {
  const [tab, setTab] = useState<Tab>("Details");
  const [form, setForm] = useState<CourseForm>({
    title: course.title,
    partner: course.partner,
    category: course.category,
    description: course.description,
    cover: isNew ? "" : `${course.id.split("-")[0]}-cabin.jpg`,
    minutes: `${course.minutes} minutes`,
    miles: String(course.miles),
  });
  const [titleError, setTitleError] = useState("");
  const [lessons, setLessons] = useState<Lesson[]>(() => lessonsFor(course));
  const [questions, setQuestions] = useState<Question[]>(() => questionsFor(course));
  const [quiz, setQuiz] = useState<QuizSettings>({ passMark: "80", attempts: "2" });
  const { toast, show } = useToast();

  const setField = (key: keyof CourseForm, value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (key === "title") setTitleError("");
  };

  const status = isNew ? "Draft" : course.status;
  const title = form.title || "New course";
  const totalMinutes = lessons.reduce((sum, l) => sum + l.minutes, 0);
  const subtitle = {
    Details: isNew ? "Draft · not saved yet" : `${status} · last saved 4 minutes ago`,
    Lessons: `${status} · ${lessons.length} lessons · ${totalMinutes || course.minutes} minutes`,
    Quiz: `${status} · ${questions.length} questions · pass at ${quiz.passMark}%`,
  }[tab];

  const save = () => {
    if (tab === "Details" && !form.title.trim()) {
      return setTitleError("Give the course a title agents will recognise.");
    }
    show(SAVED_MESSAGE[tab]);
  };

  return (
    <>
      <PageMeta title={title} subtitle={subtitle} />
      <PageBody className="!pb-6">
        <Segmented items={TABS} value={tab} onChange={setTab} />
        {tab === "Details" && <CourseDetailsTab form={form} titleError={titleError} onChange={setField} />}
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
        <Button variant="primary" size="lg" onClick={save}>
          {SAVE_LABEL[tab]}
        </Button>
      </FormActionBar>
      {toast}
    </>
  );
}
