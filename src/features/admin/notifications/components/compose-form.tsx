"use client";

import { useEffect, useState } from "react";
import { Button, Field, FormCard, FormFrame, Input, Select, SelectField, Textarea } from "@/components/ui";
import { audienceCount, composeAnnouncement } from "@/features/admin/notifications/actions";
import { AUDIENCES, CATEGORIES, CHANNELS, type ComposeInitial } from "@/features/admin/notifications/types";
import { ComposeAside } from "./compose-aside";
import { ComposeSent } from "./compose-sent";

type Errors = { title?: string; body?: string; when?: string; audience?: string };

const tooSoon = (value: string) => new Date(value).getTime() < Date.now() + 60_000;

/** `YYYY-MM-DDTHH:mm` in the browser time zone, for a datetime-local input. */
const localInput = (iso: string) => {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export function ComposeForm({ initial }: { initial?: ComposeInitial }) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [body, setBody] = useState(initial?.body ?? "");
  const [template, setTemplate] = useState(initial?.category ?? CATEGORIES[0].label);
  const [audience, setAudience] = useState(initial?.audience ?? "");
  const [channel, setChannel] = useState(initial?.channel ?? "In-app");
  const [send, setSend] = useState(initial?.scheduledAt ? "Schedule" : "Immediately");
  const [when, setWhen] = useState(() => localInput(initial?.scheduledAt ?? ""));
  const [expires, setExpires] = useState(initial?.expiresAt ?? "");
  const editingScheduled = initial?.status === "scheduled";
  const [errors, setErrors] = useState<Errors>({});
  const [done, setDone] = useState<"sent" | "draft" | null>(null);
  const [pending, setPending] = useState(false);
  const [serverError, setServerError] = useState("");
  const [counted, setCounted] = useState<{ label: string; count: number | null } | null>(null);
  const reach = counted?.label === audience && counted.count !== null ? `${counted.count.toLocaleString("en-GB")} recipients` : undefined;

  useEffect(() => {
    if (!audience) return;
    let live = true;
    audienceCount(audience).then((n) => live && setCounted({ label: audience, count: n }));
    return () => {
      live = false;
    };
  }, [audience]);

  const scheduled = send === "Schedule";

  const submit = async (sendNow: boolean) => {
    if (sendNow && !validate()) return;
    if (!sendNow) {
      const draftErrors: Errors = {};
      if (!title.trim()) draftErrors.title = "Add a title";
      if (!audience) draftErrors.audience = "Choose who this is for";
      if (scheduled && when && when !== localInput(initial?.scheduledAt ?? "") && tooSoon(when)) draftErrors.when = "Pick a time in the future";
      setErrors(draftErrors);
      if (Object.keys(draftErrors).length) return;
    }
    setPending(true);
    setServerError("");
    const res = await composeAnnouncement({
      id: initial?.id,
      audienceChanged: audience !== initial?.audience,
      channelChanged: channel !== initial?.channel,
      title: title.trim(),
      body: body.trim() || title.trim(),
      category: template,
      audience,
      channel,
      scheduledAt: scheduled && when !== localInput(initial?.scheduledAt ?? "") ? when : scheduled ? (initial?.scheduledAt ?? when) : "",
      expiresAt: expires,
      send: sendNow,
    });
    setPending(false);
    if (res.ok) setDone(sendNow ? "sent" : "draft");
    else setServerError(res.error);
  };

  const validate = () => {
    const next: Errors = {};
    if (!title.trim()) next.title = "Add a title";
    if (!body.trim()) next.body = "Add a message body";
    if (!audience) next.audience = "Choose who this is for";
    if (scheduled && !when) next.when = "Pick a date and time";
    else if (scheduled && when !== localInput(initial?.scheduledAt ?? "") && tooSoon(when)) next.when = "Pick a time in the future";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  if (done === "draft") {
    return <ComposeSent heading={editingScheduled ? "Changes saved" : "Draft saved"} message={editingScheduled ? "The schedule is updated." : "You can finish it later from the Sent list."} />;
  }
  if (done === "sent") {
    return (
      <ComposeSent
        heading={scheduled ? "Announcement scheduled" : "Announcement sent"}
        message={`"${title}" is going to ${audience.toLowerCase()} ${reach ? `(${reach})` : ""}.`}
      />
    );
  }

  return (
    <FormFrame
      actions={
        <>
          {editingScheduled ? (
            <Button size="lg" variant="primary" pending={pending} onClick={() => submit(false)}>
              Save changes
            </Button>
          ) : (
            <>
              <Button size="lg" pending={pending} onClick={() => submit(false)}>
                Save draft
              </Button>
              <Button size="lg" variant="primary" pending={pending} disabled={!audience} onClick={() => submit(true)}>
                {scheduled ? "Schedule" : "Send now"}
              </Button>
            </>
          )}
        </>
      }
    >
      <div className="flex flex-col items-start gap-5 lg:flex-row">
        <div className="flex w-full min-w-0 flex-col gap-4 lg:flex-1">
          <FormCard title="Message" subtitle="Keep it short, it has to read well on a phone">
            <Field label="Title" error={errors.title}>
              <Input size="lg" invalid={!!errors.title} value={title} onChange={(e) => setTitle(e.target.value)} />
            </Field>
            <Field label="Body" error={errors.body}>
              <Textarea invalid={!!errors.body} rows={4} value={body} onChange={(e) => setBody(e.target.value)} />
            </Field>
            <SelectField size="lg" label="Category" options={CATEGORIES.map((c) => c.label)} value={template} onChange={(e) => setTemplate(e.target.value)} />
            {serverError && <p role="alert" className="text-[14px] text-error-ink">{serverError}</p>}
          </FormCard>
          <FormCard title="Audience and delivery">
            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField
                size="lg"
                label="Audience"
                hint={audience ? reach : "Choose who receives this before it can be sent"}
                error={errors.audience}
                options={[{ value: "", label: "Choose an audience" }, ...(audience && !AUDIENCES.some((a) => a.label === audience) ? [audience] : []), ...AUDIENCES.map((a) => a.label)]}
                value={audience}
                onChange={(e) => {
                  setAudience(e.target.value);
                  setErrors((er) => ({ ...er, audience: undefined }));
                }}
              />
              <SelectField size="lg" label="Channel" options={[...(CHANNELS.some((c) => c.label === channel) ? [] : [channel]), ...CHANNELS.map((c) => c.label)].sort((a, b) => (a === "In-app" ? -1 : b === "In-app" ? 1 : 0))} value={channel} onChange={(e) => setChannel(e.target.value)} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field group label="Send" error={errors.when}>
                {!editingScheduled && (
                  <Select size="lg" aria-label="Send" value={send} onChange={(e) => setSend(e.target.value)}>
                    <option>Immediately</option>
                    <option>Schedule</option>
                  </Select>
                )}
                {scheduled && (
                  <Input
                    size="lg"
                    type="datetime-local"
                    aria-label="Send at"
                    invalid={!!errors.when}
                    value={when}
                    onChange={(e) => setWhen(e.target.value)}
                  />
                )}
              </Field>
              <Field label="Expires from the feed">
                <Input size="lg" type="date" value={expires} onChange={(e) => setExpires(e.target.value)} />
              </Field>
            </div>
          </FormCard>
        </div>
        <ComposeAside />
      </div>
    </FormFrame>
  );
}
