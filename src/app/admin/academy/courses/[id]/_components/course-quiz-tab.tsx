"use client";

import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { Button, Callout, ConfirmModal, Field, FormCard, Input, SelectField } from "@/components/ui";
import { useAcademyActions } from "@/app/admin/academy/_components/actions";
import { NumberedPanel, NumberedRow, TabLayout } from "./editor-parts";
import { QuestionEditor } from "./question-editor";
import type { Question } from "@/app/admin/academy/_components/types";

export type QuizSettings = { passMark: string; attempts: string };

const ATTEMPT_OPTIONS = ["1", "2", "3"];
const NUMBER_WORDS = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
const numberWord = (n: number) => NUMBER_WORDS[n] ?? String(n);

/** `null` = editor closed; `index: null` = adding a new question. */
type EditTarget = { index: number | null } | null;

type CourseQuizTabProps = {
  courseId: string;
  moduleId: string | null;
  quizId: string | null;
  onQuiz: (moduleId: string | null, quizId: string) => void;
  courseTitle: string;
  miles: string;
  questions: Question[];
  onQuestionsChange: (update: (prev: Question[]) => Question[]) => void;
  settings: QuizSettings;
  onSettingsChange: (settings: QuizSettings) => void;
  onNotify: (message: string) => void;
};

export function CourseQuizTab({
  courseId,
  moduleId,
  quizId,
  onQuiz,
  courseTitle,
  miles,
  questions,
  onQuestionsChange,
  settings,
  onSettingsChange,
  onNotify,
}: CourseQuizTabProps) {
  const [editing, setEditing] = useState<EditTarget>(null);
  const { addQuestion, deleteQuestion, saveQuizSettings, updateQuestion } = useAcademyActions();

  const mustCorrect = Math.ceil((Number(settings.passMark) / 100) * questions.length) || 0;
  const passHint = questions.length
    ? `${mustCorrect === questions.length ? "All" : numberWord(mustCorrect)} of ${numberWord(questions.length).toLowerCase()} correct`
    : "Add questions to set a pass mark";

  const [settingsError, setSettingsError] = useState("");
  const [savingSettings, setSavingSettings] = useState(false);
  const [removing, setRemoving] = useState<number | null>(null);
  const settingsInput = () => ({ passMark: Number(settings.passMark), attempts: Number(settings.attempts) || 2 });
  const attemptOptions = ATTEMPT_OPTIONS.includes(settings.attempts) ? ATTEMPT_OPTIONS : [...ATTEMPT_OPTIONS, settings.attempts];

  const saveSettings = async () => {
    if (!Number(settings.passMark)) return setSettingsError("Enter a pass mark between 1% and 100%.");
    setSettingsError("");
    setSavingSettings(true);
    const res = await saveQuizSettings(courseId, moduleId, quizId, settingsInput());
    setSavingSettings(false);
    if (!res.ok) return setSettingsError(res.error);
    onQuiz(res.data.moduleId, res.data.id);
    onNotify("Quiz settings saved");
  };

  const saveQuestion = async (q: Question): Promise<string | void> => {
    const index = editing?.index;
    if (index != null) {
      const res = await updateQuestion(courseId, questions[index].id, q);
      if (!res.ok) return res.error;
      onQuestionsChange((prev) => prev.map((p, i) => (i === index ? { ...q, id: p.id } : p)));
    } else {
      if (!Number(settings.passMark)) return "Set a pass mark above before adding the first question.";
      const res = await addQuestion(courseId, moduleId, quizId, settingsInput(), q);
      if (!res.ok) return res.error;
      onQuiz(res.data.moduleId, res.data.quizId);
      onQuestionsChange((prev) => [...prev, { ...q, id: res.data.id }]);
    }
    setEditing(null);
    onNotify("Question saved");
  };

  const removeQuestion = async (index: number) => {
    setRemoving(null);
    const res = await deleteQuestion(courseId, questions[index].id);
    if (!res.ok) return onNotify(res.error);
    onQuestionsChange((prev) => prev.filter((_, i) => i !== index));
    onNotify("Question deleted");
  };

  return (
    <TabLayout
      aside={
        <Callout tone="info" title="The quiz releases the miles">
          Finishing the lessons pays nothing. The {miles || 0} miles credit the moment the agent passes, and that is the event the ledger records.
        </Callout>
      }
    >
      <FormCard title="Quiz settings" subtitle="What it takes to pass">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Pass mark" hint={passHint}>
            <Input
              size="lg"
              inputMode="numeric"
              value={settings.passMark ? `${settings.passMark}%` : ""}
              onChange={(e) => {
                const value = Math.min(100, Number(e.target.value.replace(/\D/g, "")) || 0);
                onSettingsChange({ ...settings, passMark: value ? String(value) : "" });
              }}
            />
          </Field>
          <SelectField
            size="lg"
            label="Attempts allowed"
            options={attemptOptions}
            value={settings.attempts}
            onChange={(e) => onSettingsChange({ ...settings, attempts: e.target.value })}
          />
        </div>
        {settingsError && (
          <p role="alert" className="text-[13px] leading-5 text-error-ink">
            {settingsError}
          </p>
        )}
        <Button variant="primary" className="w-fit" pending={savingSettings} onClick={saveSettings}>
          Save quiz settings
        </Button>
      </FormCard>

      <NumberedPanel title="Questions" subtitle="Shown in a random order to each agent" isEmpty={questions.length === 0} emptyText="No questions yet.">
        {questions.map((q, i) => (
          <NumberedRow
            key={q.id}
            number={i + 1}
            menuLabel={`Actions for question ${i + 1}`}
            menuItems={[
              { label: "Edit question", icon: Pencil, onClick: () => setEditing({ index: i }) },
              { label: "Delete question", icon: Trash2, danger: true, onClick: () => setRemoving(i) },
            ]}
          >
            <button type="button" onClick={() => setEditing({ index: i })} className="min-w-0 flex-1 text-left">
              <p className="text-[16px] font-medium leading-6 text-ink">{q.text}</p>
              <p className="text-[14px] leading-5 text-ink-tertiary">
                {q.options.length} answers · correct: {q.options[q.correct]}
              </p>
            </button>
          </NumberedRow>
        ))}
      </NumberedPanel>

      <Button size="lg" className="w-fit" onClick={() => setEditing({ index: null })}>
        Add question
      </Button>

      <ConfirmModal
        open={removing !== null}
        title="Delete this question?"
        body="The question is removed from the quiz."
        confirmLabel="Delete question"
        danger
        onCancel={() => setRemoving(null)}
        onConfirm={() => removing !== null && removeQuestion(removing)}
      />

      {editing && (
        <QuestionEditor
          key={`${editing.index ?? "new"}-${questions.length}`}
          courseTitle={courseTitle}
          passMark={settings.passMark}
          number={(editing.index ?? questions.length) + 1}
          question={editing.index != null ? questions[editing.index] : null}
          onClose={() => setEditing(null)}
          onSave={saveQuestion}
        />
      )}
    </TabLayout>
  );
}
