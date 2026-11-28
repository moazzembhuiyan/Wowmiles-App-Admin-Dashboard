"use client";

import { useState } from "react";
import { Pencil } from "lucide-react";
import { Button, Callout, Field, FormCard, Input, SelectField } from "@/components/ui";
import { NumberedPanel, NumberedRow, reorderItems, TabLayout } from "@/features/admin/academy/components/editor-parts";
import { QuestionEditor } from "@/features/admin/academy/components/question-editor";
import type { Question } from "@/features/admin/academy/data/academy";

export type QuizSettings = { passMark: string; attempts: string };

const ATTEMPT_OPTIONS = ["1", "2", "3", "Unlimited"];
const NUMBER_WORDS = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
const numberWord = (n: number) => NUMBER_WORDS[n] ?? String(n);

/** `null` = editor closed; `index: null` = adding a new question. */
type EditTarget = { index: number | null } | null;

type CourseQuizTabProps = {
  courseTitle: string;
  miles: string;
  questions: Question[];
  onQuestionsChange: (update: (prev: Question[]) => Question[]) => void;
  settings: QuizSettings;
  onSettingsChange: (settings: QuizSettings) => void;
  onNotify: (message: string) => void;
};

export function CourseQuizTab({
  courseTitle,
  miles,
  questions,
  onQuestionsChange,
  settings,
  onSettingsChange,
  onNotify,
}: CourseQuizTabProps) {
  const [editing, setEditing] = useState<EditTarget>(null);

  const mustCorrect = Math.ceil((Number(settings.passMark) / 100) * questions.length) || 0;
  const passHint = questions.length
    ? `${mustCorrect === questions.length ? "All" : numberWord(mustCorrect)} of ${numberWord(questions.length).toLowerCase()} correct`
    : "Add questions to set a pass mark";

  const saveQuestion = (q: Question) => {
    const index = editing?.index;
    onQuestionsChange((prev) => (index != null ? prev.map((p, i) => (i === index ? q : p)) : [...prev, q]));
    setEditing(null);
    onNotify("Question saved");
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
            options={ATTEMPT_OPTIONS}
            value={settings.attempts}
            onChange={(e) => onSettingsChange({ ...settings, attempts: e.target.value })}
          />
        </div>
      </FormCard>

      <NumberedPanel title="Questions" subtitle="Shown in a random order to each agent" isEmpty={questions.length === 0} emptyText="No questions yet.">
        {questions.map((q, i) => (
          <NumberedRow
            key={q.id}
            number={i + 1}
            menuLabel={`Actions for question ${i + 1}`}
            menuItems={reorderItems({
              index: i,
              setList: onQuestionsChange,
              deleteLabel: "Delete question",
              onDelete: () => onQuestionsChange((p) => p.filter((x) => x.id !== q.id)),
              extra: [{ label: "Edit question", icon: Pencil, onClick: () => setEditing({ index: i }) }],
            })}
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
