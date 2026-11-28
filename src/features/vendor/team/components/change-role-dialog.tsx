"use client";

import { useState } from "react";
import { Button, Modal, ModalActions, ModalTitle, SelectField } from "@/components/ui";
import { assignableRoles, roleDescriptions, type Member, type Role } from "../data/team";

/** Change a teammate's role. Mount only while open. */
export function ChangeRoleDialog({
  member,
  onClose,
  onSave,
}: {
  member: Member;
  onClose: () => void;
  onSave: (role: Role) => void;
}) {
  const [role, setRole] = useState<Role>(member.role);

  return (
    <Modal onClose={onClose} closeButton>
      <ModalTitle>Change role</ModalTitle>
      <p className="mb-5 mt-2 text-[15px] leading-6 text-ink-tertiary">
        {member.name} signs in with the same email, with different access.
      </p>
      <SelectField label="Role" value={role} options={assignableRoles} hint={roleDescriptions[role]} onChange={(e) => setRole(e.target.value as Role)} />
      <ModalActions>
        <Button size="lg" onClick={onClose}>
          Cancel
        </Button>
        <Button size="lg" variant="primary" disabled={role === member.role} onClick={() => onSave(role)}>
          Save role
        </Button>
      </ModalActions>
    </Modal>
  );
}
