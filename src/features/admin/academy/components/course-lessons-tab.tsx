"use client";

import { useState } from "react";
import { Button, Callout, Field, FormCard, Input, SelectField } from "@/components/ui";
import { NumberedPanel, NumberedRow, reorderItems, TabLayout } from "@/features/admin/academy/components/editor-parts";
import type { Lesson } from "@/features/admin/academy/data/academy";

const KINDS: Lesson["kind"][] = ["Video", "Slides", "Webinar recording"];
const DEFAULT_MINUTES = "5";

type LessonDraft = { title: string; kind: Lesson["kind"]; minutes: string };
const blankDraft = (): LessonDraft => ({ title: "", kind: KINDS[0], minutes: DEFAULT_MINUTES });

type CourseLessonsTabProps = {
  lessons: Lesson[];
  onChange: (update: (prev: Lesson[]) => Lesson[]) => void;
};

export function CourseLessonsTab({ lessons, onChange }: CourseLessonsTabProps) {
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState<LessonDraft>(blankDraft);

  const addLesson = () => {
    const lesson: Lesson = {
      id: `l-${Date.now()}`,
      title: draft.title.trim(),
      kind: draft.kind,
      minutes: Number(draft.minutes) || Number(DEFAULT_MINUTES),
    };
    onChange((prev) => [...prev, lesson]);
    setDraft(blankDraft());
    setAdding(false);
  };

  return (
    <TabLayout
      aside={
        <>
          <Callout tone="info" title="Lesson types">
            Video, slides and webinar recordings all behave the same way: the agent has to reach the end before the lesson counts as done.
          </Callout>
          <Callout tone="neutral" title="Order matters">
            Lessons unlock in sequence. The quiz stays locked until every lesson is complete.
          </Callout>
        </>
      }
    >
      <NumberedPanel title="Lessons" subtitle="Agents work through these in order" isEmpty={lessons.length === 0} emptyText="No lessons yet. Add the first one below.">
        {lessons.map((l, i) => (
          <NumberedRow
            key={l.id}
            number={i + 1}
            menuLabel={`Actions for ${l.title}`}
            menuItems={reorderItems({
              index: i,
              setList: onChange,
              deleteLabel: "Delete lesson",
              onDelete: () => onChange((p) => p.filter((x) => x.id !== l.id)),
            })}
          >
            <div className="min-w-0 flex-1">
              <p className="truncate text-[16px] font-medium leading-6 text-ink">{l.title}</p>
              <p className="text-[14px] leading-5 text-ink-tertiary">
                {l.kind} · {l.minutes} min
              </p>
            </div>
          </NumberedRow>
        ))}
      </NumberedPanel>

      {adding ? (
        <FormCard title="Add lesson">
          <Field label="Lesson title">
            <Input size="lg" value={draft.title} onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))} />
          </Field>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SelectField
              size="lg"
              label="Type"
              options={KINDS}
              value={draft.kind}
              onChange={(e) => setDraft((d) => ({ ...d, kind: e.target.value as Lesson["kind"] }))}
            />
            <Field label="Minutes">
              <Input
                size="lg"
                inputMode="numeric"
                value={draft.minutes}
                onChange={(e) => setDraft((d) => ({ ...d, minutes: e.target.value.replace(/\D/g, "") }))}
              />
            </Field>
          </div>
          <div className="flex gap-3">
            <Button onClick={() => setAdding(false)}>Cancel</Button>
            <Button variant="primary" disabled={!draft.title.trim()} onClick={addLesson}>
              Add lesson
            </Button>
          </div>
        </FormCard>
      ) : (
        <Button size="lg" className="w-fit" onClick={() => setAdding(true)}>
          Add lesson
        </Button>
      )}
    </TabLayout>
  );
}
