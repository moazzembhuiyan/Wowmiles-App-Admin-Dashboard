"use client";

import { usePending } from "@/lib/use-pending";
import { CircleCheck, UserPlus } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button, Callout, Field, Input, Modal, ModalActions, ModalTitle, SelectField } from "@/components/ui";
import { assignableRoles, roleDescriptions, type Role } from "../data/team";

type Props = {
  seatsUsed: number;
  seatLimit: number;
  /** Emails already on the team, to reject duplicates. */
  existingEmails: string[];
  onClose: () => void;
  onInvite: (invite: { name: string; email: string; role: Role }) => void;
};

type Errors = Partial<Record<"name" | "email", string>>;

/** Invite form that turns into a confirmation once sent. Mount only while open. */
export function InviteDialog({ seatsUsed, seatLimit, existingEmails, onClose, onInvite }: Props) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("Staff");
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);
  const full = seatsUsed >= seatLimit;

  const { pending, run } = usePending();
  function submit(e: FormEvent) {
    e.preventDefault();
    const next: Errors = {};
    if (!name.trim()) next.name = "Enter their full name.";
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) next.email = "Enter a valid work email.";
    else if (existingEmails.includes(email.trim().toLowerCase())) next.email = "This person is already on your team.";
    setErrors(next);
    if (Object.keys(next).length) return;
    run(() => {
      onInvite({ name: name.trim(), email: email.trim(), role });
      setSent(true);
    });
  }

  if (sent) {
    return (
      <Modal onClose={onClose}>
        <div className="flex size-[52px] items-center justify-center rounded-2xl bg-success-subtle text-success">
          <CircleCheck size={24} />
        </div>
        <div className="mt-5">
          <ModalTitle>Invite sent</ModalTitle>
        </div>
        <p className="mt-3 text-[16px] leading-6 text-ink-tertiary">
          {name.trim()} will get an email at {email.trim()} with a link to set their password. It expires in 7 days.
        </p>
        <Button size="lg" variant="primary" className="mt-6 w-full" onClick={onClose}>
          Done
        </Button>
      </Modal>
    );
  }

  return (
    <Modal onClose={onClose} closeButton>
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <div className="flex size-[52px] items-center justify-center rounded-2xl bg-info-subtle text-info">
          <UserPlus size={24} />
        </div>
        <div>
          <ModalTitle>Invite teammate</ModalTitle>
          <p className="mt-2 text-[15px] leading-6 text-ink-tertiary">They get an email and set their own password.</p>
        </div>
        <Field label="Full name" error={errors.name}>
          <Input value={name} invalid={!!errors.name} placeholder="e.g. Yusuf Darwish" autoFocus onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field label="Work email" error={errors.email}>
          <Input type="email" value={email} invalid={!!errors.email} placeholder="name@emirates.com" onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <SelectField label="Role" value={role} options={assignableRoles} hint={roleDescriptions[role]} onChange={(e) => setRole(e.target.value as Role)} />
        {full ? (
          <Callout tone="warning" title="No seats left">
            Your plan includes {seatLimit} seats and all are in use. Remove a member to free one.
          </Callout>
        ) : (
          <Callout tone="info" title={`${seatsUsed} of ${seatLimit} seats used`}>
            Invites expire in 7 days. If they do not set a password in time, send the invite again from the Team list.
          </Callout>
        )}
        <ModalActions>
          <Button size="lg" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" size="lg" variant="primary" pending={pending} disabled={full}>
            Send invite
          </Button>
        </ModalActions>
      </form>
    </Modal>
  );
}
