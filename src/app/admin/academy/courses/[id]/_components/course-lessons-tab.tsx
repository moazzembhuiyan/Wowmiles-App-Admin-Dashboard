"use client";

import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { Button, Callout, ConfirmModal, Field, FormCard, Input, SelectField } from "@/components/ui";
import { useAcademyActions } from "@/app/admin/academy/_components/actions";
import { NumberedPanel, NumberedRow, TabLayout } from "./editor-parts";
import type { Lesson } from "@/app/admin/academy/_components/types";

const KINDS: Lesson["kind"][] = ["Video", "Slides", "Article", "Document", "Audio"];
const DEFAULT_MINUTES = "5";

type LessonDraft = { title: string; kind: Lesson["kind"]; minutes: string };
const blankDraft = (): LessonDraft => ({ title: "", kind: KINDS[0], minutes: DEFAULT_MINUTES });

type CourseLessonsTabProps = {
  courseId: string;
  moduleId: string | null;
  lessons: Lesson[];
  onChange: (update: (prev: Lesson[]) => Lesson[]) => void;
  onModule: (id: string) => void;
  onNotify: (message: string) => void;
};

export function CourseLessonsTab({ courseId, moduleId, lessons, onChange, onModule, onNotify }: CourseLessonsTabProps) {
  /** `null` = form closed, `"new"` = adding, otherwise the id of the lesson being edited. */
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const [draft, setDraft] = useState<LessonDraft>(blankDraft);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [removing, setRemoving] = useState<Lesson | null>(null);
  const { addLesson, deleteLesson, updateLesson } = useAcademyActions();

  const open = (target: string | "new", initial: LessonDraft) => {
    setDraft(initial);
    setError("");
    setEditing(target);
  };

  const submit = async () => {
    const title = draft.title.trim();
    if (!title) return setError("Give the lesson a title.");
    const minutes = Number(draft.minutes) || Number(DEFAULT_MINUTES);
    setBusy(true);
    setError("");
    if (editing === "new") {
      const res = await addLesson(courseId, moduleId, { title, kind: draft.kind, minutes });
      setBusy(false);
      if (!res.ok) return setError(res.error);
      onModule(res.data.moduleId);
      onChange((prev) => [...prev, { id: res.data.id, title, kind: draft.kind, minutes }]);
      onNotify("Lesson added");
    } else if (editing) {
      const res = await updateLesson(courseId, editing, { title, kind: draft.kind, minutes });
      setBusy(false);
      if (!res.ok) return setError(res.error);
      onChange((prev) => prev.map((l) => (l.id === editing ? { ...l, title, kind: draft.kind, minutes } : l)));
      onNotify("Lesson saved");
    }
    setEditing(null);
    setDraft(blankDraft());
  };

  const remove = async (lesson: Lesson) => {
    setRemoving(null);
    const res = await deleteLesson(courseId, lesson.id);
    if (!res.ok) return onNotify(res.error);
    onChange((prev) => prev.filter((l) => l.id !== lesson.id));
    onNotify("Lesson deleted");
  };

  return (
    <TabLayout
      aside={
        <>
          <Callout tone="info" title="Lessons save as you add them">
            Each lesson is stored the moment you add, edit or delete it. There is nothing more to save on this tab.
          </Callout>
          <Callout tone="neutral" title="Order">
            Lessons appear in the order they were added. Reordering is not supported by the backend yet.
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
            menuItems={[
              { label: "Edit lesson", icon: Pencil, onClick: () => open(l.id, { title: l.title, kind: l.kind, minutes: String(l.minutes) }) },
              { label: "Delete lesson", icon: Trash2, danger: true, onClick: () => setRemoving(l) },
            ]}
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

      {editing ? (
        <FormCard title={editing === "new" ? "Add lesson" : "Edit lesson"}>
          <Field label="Lesson title *" error={error}>
            <Input size="lg" invalid={!!error} value={draft.title} onChange={(e) => { setDraft((d) => ({ ...d, title: e.target.value })); setError(""); }} />
          </Field>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SelectField size="lg" label="Type" options={KINDS} value={draft.kind} onChange={(e) => setDraft((d) => ({ ...d, kind: e.target.value as Lesson["kind"] }))} />
            <Field label="Minutes">
              <Input size="lg" inputMode="numeric" value={draft.minutes} onChange={(e) => setDraft((d) => ({ ...d, minutes: e.target.value.replace(/\D/g, "") }))} />
            </Field>
          </div>
          <div className="flex gap-3">
            <Button onClick={() => setEditing(null)}>Cancel</Button>
            <Button variant="primary" pending={busy} onClick={submit}>
              {editing === "new" ? "Add lesson" : "Save lesson"}
            </Button>
          </div>
        </FormCard>
      ) : (
        <Button size="lg" className="w-fit" onClick={() => open("new", blankDraft())}>
          Add lesson
        </Button>
      )}

      <ConfirmModal
        open={!!removing}
        title="Delete this lesson?"
        body={`"${removing?.title ?? ""}" will be removed from the course.`}
        confirmLabel="Delete lesson"
        danger
        onCancel={() => setRemoving(null)}
        onConfirm={() => removing && remove(removing)}
      />
    </TabLayout>
  );
}
