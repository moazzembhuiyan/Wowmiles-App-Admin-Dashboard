"use client";

import { useState } from "react";
import type { ActionResult } from "@/features/admin/team/actions";
import { CheckCircle2, Info, Plus } from "lucide-react";
import { Button, Field, Input, Modal, ModalActions, ModalTitle, SelectField } from "@/components/ui";
import { roleNames, type RoleName } from "@/features/admin/team/data/team";

type Props = {
  onClose: () => void;
  onInvite: (name: string, email: string, role: RoleName, idempotencyKey: string) => Promise<ActionResult>;
};

/** Invite form that turns into a confirmation once sent. Mount it only while open. */
export function InviteDialog({ onClose, onInvite }: Props) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<RoleName>("Operations");
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  const [sent, setSent] = useState(false);
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState("");
  // One key per dialog: a retry of the same invite is not created twice.
  const [key] = useState(() => crypto.randomUUID());

  async function submit() {
    const next: typeof errors = {};
    if (!name.trim()) next.name = "Enter their full name";
    if (!/^\S+@\S+\.\S+$/.test(email)) next.email = "Enter a valid work email";
    setErrors(next);
    if (Object.keys(next).length) return;
    setPending(true);
    setFailure("");
    const result = await onInvite(name.trim(), email.trim(), role, key);
    setPending(false);
    if (result.ok) setSent(true);
    else setFailure(result.error);
  }

  if (sent) {
    return (
      <Modal onClose={onClose}>
        <div className="flex flex-col items-start gap-3">
          <div className="flex size-[52px] items-center justify-center rounded-2xl bg-success-subtle text-success-ink">
            <CheckCircle2 size={24} />
          </div>
          <ModalTitle>Invite sent</ModalTitle>
          <p className="text-[16px] leading-6 text-ink-tertiary">
            {name} will get an email at {email} with a link to set their password. It expires after seven days.
          </p>
          <Button variant="primary" size="lg" className="mt-2 w-full" onClick={onClose}>
            Done
          </Button>
        </div>
      </Modal>
    );
  }

  return (
    <Modal onClose={onClose}>
      <div className="flex flex-col gap-4">
        <div className="flex size-[52px] items-center justify-center rounded-2xl bg-info-subtle text-info">
          <Plus size={24} />
        </div>
        <div>
          <ModalTitle>Invite an admin</ModalTitle>
          <p className="mt-2 text-[16px] leading-6 text-ink-tertiary">
            They get an email with a link to set their own password. The invite expires after seven days.
          </p>
        </div>
        <Field label="Full name" error={errors.name}>
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Leila Haddad" invalid={!!errors.name} />
        </Field>
        <Field label="Work email" error={errors.email}>
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="leila@beverlygroup.com"
            invalid={!!errors.email}
          />
        </Field>
        <SelectField label="Role" value={role} options={roleNames} onChange={(e) => setRole(e.target.value as RoleName)} />
        {failure && (
          <p role="alert" className="rounded-xl bg-error-subtle px-4 py-3 text-[14px] leading-5 text-error-ink">
            {failure}
          </p>
        )}
        <div className="flex items-start gap-2.5 rounded-xl bg-info-subtle px-3.5 py-3 text-[14px] leading-5 text-ink-tertiary">
          <Info size={16} className="mt-0.5 shrink-0 text-info" />
          Finance and Settings stay restricted to Administrators.
        </div>
      </div>
      <ModalActions>
        <Button size="lg" onClick={onClose}>
          Cancel
        </Button>
        <Button size="lg" variant="primary" pending={pending} onClick={submit}>
          Send invite
        </Button>
      </ModalActions>
    </Modal>
  );
}
