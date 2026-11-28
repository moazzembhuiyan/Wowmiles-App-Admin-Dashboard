"use client";

import { useState } from "react";
import { Button, Field, FormCard, FormFrame, Input, Select, SelectField, Textarea } from "@/components/ui";
import { audiences, channels, linkTargets, templateOptions } from "@/features/admin/notifications/data/notifications";
import { ComposeAside } from "./compose-aside";
import { ComposeSent } from "./compose-sent";

type Errors = { title?: string; body?: string; when?: string };

export function ComposeForm() {
  const [title, setTitle] = useState("Double miles on Emirates is live");
  const [body, setBody] = useState(
    "Every Emirates booking earns twice the usual miles until 30 November. Register your bookings as normal.",
  );
  const [template, setTemplate] = useState("Campaign launch");
  const [link, setLink] = useState("Campaign detail");
  const [audience, setAudience] = useState(audiences[0].label);
  const [channel, setChannel] = useState(channels[0]);
  const [send, setSend] = useState("Immediately");
  const [when, setWhen] = useState("");
  const [expires, setExpires] = useState("2026-11-30");
  const [errors, setErrors] = useState<Errors>({});
  const [done, setDone] = useState<"sent" | "draft" | null>(null);
  const reach = audiences.find((a) => a.label === audience)?.reach;
  const scheduled = send === "Schedule";

  const validate = () => {
    const next: Errors = {};
    if (!title.trim()) next.title = "Add a title";
    if (!body.trim()) next.body = "Add a message body";
    if (scheduled && !when) next.when = "Pick a date and time";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  if (done === "draft") {
    return <ComposeSent heading="Draft saved" message="You can finish it later from the Sent list." />;
  }
  if (done === "sent") {
    return (
      <ComposeSent
        heading={scheduled ? "Announcement scheduled" : "Announcement sent"}
        message={`"${title}" is going to ${audience.toLowerCase()} (${reach}).`}
      />
    );
  }

  return (
    <FormFrame
      actions={
        <>
          <Button size="lg" onClick={() => setDone("draft")}>
            Save draft
          </Button>
          <Button size="lg" variant="primary" onClick={() => validate() && setDone("sent")}>
            {scheduled ? "Schedule" : "Send now"}
          </Button>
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
            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField size="lg" label="Template" options={templateOptions} value={template} onChange={(e) => setTemplate(e.target.value)} />
              <SelectField size="lg" label="Links to" options={linkTargets} value={link} onChange={(e) => setLink(e.target.value)} />
            </div>
          </FormCard>
          <FormCard title="Audience and delivery">
            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField
                size="lg"
                label="Audience"
                hint={reach}
                options={audiences.map((a) => a.label)}
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
              />
              <SelectField size="lg" label="Channel" options={channels} value={channel} onChange={(e) => setChannel(e.target.value)} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field group label="Send" error={errors.when}>
                <Select size="lg" aria-label="Send" value={send} onChange={(e) => setSend(e.target.value)}>
                  <option>Immediately</option>
                  <option>Schedule</option>
                </Select>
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
