"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useSyncedState } from "@/lib/use-synced-state";
import { PageMeta } from "@/components/layout/page-meta";
import {
  Button,
  Callout,
  Card,
  ConfirmModal,
  DetailRow,
  Field,
  FormFrame,
  Panel,
  Textarea,
  useToast,
} from "@/components/ui";
import { cn } from "@/lib/cn";
import { useUnsavedWarning } from "@/lib/use-unsaved-warning";
import { useSupportActions } from "./actions";
import type { Message, RequestStatus, SupportRequest } from "./support";
import { RequestStatusPill } from "./request-status";

function MessageBubble({ message: m }: { message: Message }) {
  return (
    <li className="flex gap-3 border-t border-hairline px-5 py-4 first:border-t-0">
      <span
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold",
          m.mine ? "bg-brand-subtle text-brand" : "bg-info-subtle text-info-ink",
        )}
      >
        {m.initials}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-3 text-[14px] leading-5">
          <p className="min-w-0 truncate font-medium text-ink">{m.who}</p>
          <p className="shrink-0 text-ink-tertiary">{m.when}</p>
        </div>
        <p className="mt-1 whitespace-pre-line text-[16px] leading-6 text-ink-tertiary">{m.text}</p>
      </div>
    </li>
  );
}

export function RequestConversation({ request, messages: initial }: { request: SupportRequest; messages: Message[] }) {
  const { toast, show } = useToast();
  const { closeRequest, reopenRequest, sendReply } = useSupportActions();
  const [messages, setMessages] = useSyncedState<Message[]>(initial);
  const [pending, startTransition] = useTransition();
  const [status, setStatus] = useSyncedState<RequestStatus>(request.status);
  const [reply, setReply] = useState("");
  const [error, setError] = useState("");
  const [closing, setClosing] = useState(false);

  const closed = status === "Closed";
  useUnsavedWarning(reply.trim().length > 0);

  function send(e: FormEvent) {
    e.preventDefault();
    if (!reply.trim()) return setError("Write a reply before sending.");
    const text = reply.trim();
    startTransition(async () => {
      const res = await sendReply(request.id, text);
      if (!res.ok) return setError(res.error);
      setMessages((list) => [...list, { id: `${request.id}-${list.length}`, who: "You", initials: "ME", when: "Just now", text, mine: true }]);
      setReply("");
      setError("");
      setStatus("Waiting on Beverly");
      show("Reply sent.");
    });
  }

  return (
    <form onSubmit={send} noValidate>
      <PageMeta title={request.subject} subtitle={`${request.reference} · ${request.about} · opened ${request.opened}`} />
      <FormFrame
        actions={
          closed ? (
            <Button
              size="lg"
              disabled={pending}
              onClick={() =>
                startTransition(async () => {
                  const res = await reopenRequest(request.id);
                  if (res.ok) setStatus("Open");
                  else show(res.error);
                })
              }
            >
              Reopen request
            </Button>
          ) : (
            <>
              <Button size="lg" onClick={() => setClosing(true)}>
                Close request
              </Button>
              <Button type="submit" variant="primary" size="lg" disabled={pending}>
                Send reply
              </Button>
            </>
          )
        }
      >
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="flex flex-col gap-4">
            <Card>
              <ul aria-label="Conversation">
                {messages.map((m) => (
                  <MessageBubble key={m.id} message={m} />
                ))}
              </ul>
            </Card>
            {closed ? (
              <Callout tone="neutral" title="This request is closed">
                Reopen it if you still need help. Beverly is notified when you do.
              </Callout>
            ) : (
              <Panel title="Reply">
                <Field label="Message" error={error}>
                  <Textarea
                    value={reply}
                    invalid={!!error}
                    rows={4}
                    placeholder="Write your reply…"
                    onChange={(e) => {
                      setReply(e.target.value);
                      setError("");
                    }}
                  />
                </Field>
              </Panel>
            )}
          </div>

          <div className="flex flex-col gap-4">
            <Panel title="Request">
              <div className="-mt-1">
                <DetailRow label="Reference" value={request.reference} />
                <DetailRow label="About" value={request.about} />
                <DetailRow label="Handled by" sub="Beverly Group" value="Support team" />
                <DetailRow label="Status" value={<RequestStatusPill status={status} />} />
              </div>
            </Panel>
            <Callout tone="info" title="How replies work">
              Beverly answers here. Any agreed correction appears on your statement as a reversal line.
            </Callout>
          </div>
        </div>
      </FormFrame>

      {closing && (
        <ConfirmModal
          title="Close request?"
          body="This request will be marked closed. You can reopen it later if you still need help."
          confirmLabel="Close request"
          onCancel={() => setClosing(false)}
          onConfirm={() => {
            setClosing(false);
            startTransition(async () => {
              const res = await closeRequest(request.id);
              if (res.ok) {
                setStatus("Closed");
                show(`${request.reference} closed.`);
              } else show(res.error);
            });
          }}
        />
      )}
      {toast}
    </form>
  );
}
