"use client";

import { useState } from "react";
import { Button, DetailRow, Field, Input, Modal, ModalActions, ModalTitle, Textarea } from "@/components/ui";
import { useSubmit } from "@/app/provider/_components/use-submit";
import { useRequestActions } from "./actions";
import { firstName, formatEuro, type ProviderRequest } from "./data/requests";

const REFERENCE_PATTERN = /^[A-Za-z0-9-]{0,30}$/;
const MAX_NOTE = 200;

/** Final check before a held booking is confirmed; the optional details are sent to the agent. */
export function ConfirmRequestDialog({
  request,
  onClose,
  onDone,
}: {
  request: ProviderRequest;
  onClose: () => void;
  onDone: (message: string) => void;
}) {
  const { pending, error: failure, submit: send } = useSubmit();
  const { confirmRequest } = useRequestActions();
  const [key] = useState(() => crypto.randomUUID());
  const [reference, setReference] = useState("");
  const [meeting, setMeeting] = useState("");
  const [bring, setBring] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const tooLong = `Keep this under ${MAX_NOTE} characters.`;
  const errors = {
    reference: REFERENCE_PATTERN.test(reference) ? undefined : "Use letters, numbers and dashes only, up to 30 characters.",
    meeting: meeting.length > MAX_NOTE ? tooLong : undefined,
    bring: bring.length > MAX_NOTE ? tooLong : undefined,
  };
  const invalid = Object.values(errors).some(Boolean);
  const shown = (key: keyof typeof errors) => (submitted ? errors[key] : undefined);
  const agent = firstName(request);

  const submit = async () => {
    setSubmitted(true);
    if (invalid) return;
    const sent = await send(() =>
      confirmRequest(request.id, { providerReference: reference, meetingPoint: meeting, bringNotes: bring }, key),
    );
    if (sent) onDone(`${request.publicId} confirmed. ${agent} has been notified.`);
  };

  return (
    <Modal onClose={onClose} width={560} closeButton>
      <ModalTitle>Confirm {request.publicId}</ModalTitle>
      <p className="mt-1 text-[14px] leading-5 text-ink-tertiary">
        {request.agent} · {request.experience.toLowerCase()} · {request.date}
      </p>

      <div className="mt-4 rounded-2xl border border-hairline px-4">
        <DetailRow label="Status" sub="In their app straight away" value="Confirmed" />
        <DetailRow label="Miles" sub="Held miles are now spent" value={`${request.miles.toLocaleString("en")} used`} />
        <DetailRow label="Goes on your settlement" sub="Added when the guests attend" value={request.rate ? formatEuro(request.rate) : "Set by Beverly"} />
      </div>

      <div className="mt-5 flex flex-col gap-4">
        <p className="text-[14px] leading-5 text-ink-tertiary">Optional, but it saves a phone call.</p>
        <Field label="Your reference" error={shown("reference")}>
          <Input
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            placeholder="ANT-SAF-7741"
            invalid={!!shown("reference")}
          />
        </Field>
        <Field label="Meeting point and time" error={shown("meeting")}>
          <Input
            value={meeting}
            onChange={(e) => setMeeting(e.target.value)}
            placeholder="15:30 at the hotel lobby"
            invalid={!!shown("meeting")}
          />
        </Field>
        <Field label="Anything the guests should bring" error={shown("bring")}>
          <Textarea
            value={bring}
            onChange={(e) => setBring(e.target.value)}
            placeholder="Closed shoes and a light jacket"
            invalid={!!shown("bring")}
            className="min-h-[72px]"
          />
        </Field>
      </div>

      {failure && <p className="mt-3 text-[14px] text-error">{failure}</p>}
      <ModalActions>
        <Button size="lg" onClick={onClose}>
          Back
        </Button>
        <Button size="lg" variant="primary" pending={pending} disabled={submitted && invalid} onClick={submit}>
          Confirm and notify {agent}
        </Button>
      </ModalActions>
    </Modal>
  );
}
