"use client";

import { useState } from "react";
import { Button, ConfirmModal, Modal, ModalActions, ModalTitle, SelectField } from "@/components/ui";
import { roleNames, type RoleName, type TeamMember } from "@/features/admin/team/data/team";
import type { MemberAction } from "./team-dialogs";

type Props = {
  action: MemberAction;
  member: TeamMember;
  onClose: () => void;
  onConfirm: (role: RoleName) => void;
};

/** Dialog for a single-member action; mount it only while open. */
export function MemberDialog({ action, member, onClose, onConfirm }: Props) {
  if (action === "role") return <ChangeRoleDialog member={member} onClose={onClose} onConfirm={onConfirm} />;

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
    remove: {
      title: "Remove admin",
      body: `${member.name} loses all access. Their past actions stay in the audit log.`,
      cta: "Remove admin",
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
      onConfirm={() => onConfirm(member.role)}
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
        <Button size="lg" variant="primary" onClick={() => onConfirm(role)}>
          Save role
        </Button>
      </ModalActions>
    </Modal>
  );
}
