"use client";

import { useState } from "react";
import { Info, Plus, XCircle } from "lucide-react";
import { Button, Field, Input, Modal, ModalActions, ModalTitle, Textarea } from "@/components/ui";
import type { Question } from "@/app/admin/academy/_components/types";

type Draft = { text: string; options: string[]; correct: number; explanation: string };

const BLANK_DRAFT: Draft = { text: "", options: ["", "", "", ""], correct: -1, explanation: "" };

function toDraft(q: Question | null): Draft {
  return q ? { text: q.text, options: [...q.options], correct: q.correct, explanation: q.explanation } : BLANK_DRAFT;
}

type QuestionEditorProps = {
  courseTitle: string;
  passMark: string;
  /** 1-based position shown in the title. */
  number: number;
  /** `null` when adding a new question. */
  question: Question | null;
  onClose: () => void;
  /** Resolves to an error message to show in the form, or nothing on success. */
  onSave: (question: Question) => Promise<string | void>;
};

/** Mount only while open (with a key per target); remounting resets the draft. */
export function QuestionEditor({ courseTitle, passMark, number, question, onClose, onSave }: QuestionEditorProps) {
  const [draft, setDraft] = useState<Draft>(() => toDraft(question));
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const update = (patch: Partial<Draft>) => {
    setDraft((d) => ({ ...d, ...patch }));
    setError("");
  };
  const setOption = (i: number, value: string) => update({ options: draft.options.map((o, j) => (j === i ? value : o)) });
  const removeOption = (i: number) =>
    update({
      options: draft.options.filter((_, j) => j !== i),
      correct: draft.correct === i ? -1 : draft.correct > i ? draft.correct - 1 : draft.correct,
    });

  const save = async () => {
    const options = draft.options.map((o) => o.trim());
    if (!draft.text.trim()) return setError("Write the question first.");
    if (options.length < 2 || options.some((o) => !o)) return setError("Every answer option needs text, and a question needs at least two.");
    if (draft.correct < 0) return setError("Mark exactly one answer as correct.");
    setPending(true);
    const failure = await onSave({
      id: question?.id ?? "",
      text: draft.text.trim(),
      options,
      correct: draft.correct,
      explanation: draft.explanation.trim(),
    });
    setPending(false);
    if (failure) setError(failure);
  };

  return (
    <Modal onClose={onClose} width={620} closeButton>
      <ModalTitle>Question {number}</ModalTitle>
      <p className="mt-0.5 text-[14px] leading-5 text-ink-tertiary">
        {courseTitle} · pass mark {passMark}%
      </p>

      <div className="mt-5">
        <Field label="Question">
          <Textarea className="min-h-[74px]" value={draft.text} onChange={(e) => update({ text: e.target.value })} />
        </Field>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 text-[14px] leading-5 text-ink-tertiary">
        <span className="font-medium">Answer options</span>
        <span>Tap the circle to mark the correct one</span>
      </div>
      <ul className="mt-2 flex flex-col gap-2">
        {draft.options.map((option, i) => {
          const correct = draft.correct === i;
          return (
            <li
              key={i}
              className={`flex h-[50px] items-center gap-3 rounded-xl border px-3.5 ${
                correct ? "border-success bg-success-subtle" : "border-hairline bg-surface"
              }`}
            >
              <button
                type="button"
                role="radio"
                aria-checked={correct}
                aria-label={`Mark option ${i + 1} as correct`}
                onClick={() => update({ correct: i })}
                className={`size-5 shrink-0 rounded-full border-2 ${correct ? "border-success bg-success" : "border-hairline bg-surface"}`}
              />
              <input
                aria-label={`Option ${i + 1}`}
                value={option}
                placeholder={`Option ${i + 1}`}
                onChange={(e) => setOption(i, e.target.value)}
                className="min-w-0 flex-1 bg-transparent text-[16px] text-ink outline-none placeholder:text-ink-tertiary"
              />
              {correct ? (
                <span className="rounded-full bg-success px-2.5 py-0.5 text-[12px] font-bold tracking-[0.12px] text-white">Correct</span>
              ) : (
                <button
                  type="button"
                  aria-label={`Remove option ${i + 1}`}
                  disabled={draft.options.length <= 2}
                  onClick={() => removeOption(i)}
                  className="text-ink-tertiary hover:text-error disabled:opacity-40"
                >
                  <XCircle size={18} />
                </button>
              )}
            </li>
          );
        })}
      </ul>
      <button
        type="button"
        onClick={() => update({ options: [...draft.options, ""] })}
        className="mt-3 flex items-center gap-2 text-[14px] font-medium text-info hover:underline"
      >
        <Plus size={16} /> Add another option
      </button>

      <div className="mt-4">
        <Field label="Shown after answering">
          <Input size="lg" value={draft.explanation} onChange={(e) => update({ explanation: e.target.value })} />
        </Field>
      </div>

      <div className="mt-4 flex items-start gap-3 rounded-xl bg-info-subtle px-3.5 py-3 text-[14px] leading-5 text-ink-tertiary">
        <Info size={16} className="mt-0.5 shrink-0 text-info" />
        Every question needs exactly one correct answer. Questions are shown in a random order to each agent.
      </div>
      {error && (
        <p role="alert" className="mt-3 flex items-center gap-1.5 text-[14px] text-error-ink">
          <XCircle size={14} /> {error}
        </p>
      )}

      <ModalActions>
        <Button size="lg" onClick={onClose}>
          Cancel
        </Button>
        <Button size="lg" variant="primary" pending={pending} onClick={save}>
          Save question
        </Button>
      </ModalActions>
    </Modal>
  );
}
