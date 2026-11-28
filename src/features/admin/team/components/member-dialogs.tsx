"use client";

import { useState } from "react";
import { Button, ConfirmModal, Field, Input, Modal, ModalActions, ModalTitle, SelectField } from "@/components/ui";
import { roleNames, type RoleName, type TeamMember } from "@/features/admin/team/data/team";
import type { MemberAction } from "./team-dialogs";

type Props = {
  action: MemberAction;
  member: TeamMember;
  onClose: () => void;
  onConfirm: (role: RoleName, reason: string) => void;
};

/** Dialog for a single-member action; mount it only while open. */
export function MemberDialog({ action, member, onClose, onConfirm }: Props) {
  if (action === "role") return <ChangeRoleDialog member={member} onClose={onClose} onConfirm={onConfirm} />;
  if (action === "suspend") return <SuspendDialog member={member} onClose={onClose} onConfirm={onConfirm} />;

  const copy = {
    suspend: {
      title: "Suspend access",
      body: `${member.name} will be signed out and cannot sign in until you reinstate them.`,
      cta: "Suspend",
      danger: true,
    },
    reinstate: {
      title: "Reinstate access",
      body: `${member.name} will be able to sign in again with the ${member.role} role.`,
      cta: "Reinstate",
      danger: false,
    },
    delete: {
      title: "Remove from team",
      body: `${member.name} will lose access to the console and be removed from the team list.`,
      cta: "Remove",
      danger: true,
    },
    remove: {
      title: "Revoke invite",
      body: `${member.name} will not be able to use the invite link, and the pending account is deleted.`,
      cta: "Revoke invite",
      danger: true,
    },
  }[action];

  return (
    <ConfirmModal
      title={copy.title}
      body={copy.body}
      confirmLabel={copy.cta}
      danger={copy.danger}
      onCancel={onClose}
      onConfirm={() => onConfirm(member.role, "")}
    />
  );
}

function ChangeRoleDialog({ member, onClose, onConfirm }: Omit<Props, "action">) {
  const [role, setRole] = useState<RoleName>(member.role);
  return (
    <Modal onClose={onClose} closeButton>
      <ModalTitle>Change role</ModalTitle>
      <p className="mb-4 mt-2 text-[16px] leading-6 text-ink-tertiary">Choose what {member.name} can do in the console.</p>
      <SelectField label="Role" value={role} options={roleNames} onChange={(e) => setRole(e.target.value as RoleName)} />
      <ModalActions>
        <Button size="lg" onClick={onClose}>
          Cancel
        </Button>
        <Button size="lg" variant="primary" onClick={() => onConfirm(role, "")}>
          Save role
        </Button>
      </ModalActions>
    </Modal>
  );
}

function SuspendDialog({ member, onClose, onConfirm }: Omit<Props, "action">) {
  const [reason, setReason] = useState("");
  return (
    <Modal onClose={onClose} closeButton>
      <ModalTitle>Suspend access</ModalTitle>
      <p className="mb-4 mt-2 text-[16px] leading-6 text-ink-tertiary">
        {member.name} will be signed out and cannot sign in until you reinstate them.
      </p>
      <Field label="Reason">
        <Input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Left the company" maxLength={500} />
      </Field>
      <ModalActions>
        <Button size="lg" onClick={onClose}>
          Cancel
        </Button>
        <Button size="lg" variant="danger" disabled={!reason.trim()} onClick={() => onConfirm(member.role, reason.trim())}>
          Suspend
        </Button>
      </ModalActions>
    </Modal>
  );
}
