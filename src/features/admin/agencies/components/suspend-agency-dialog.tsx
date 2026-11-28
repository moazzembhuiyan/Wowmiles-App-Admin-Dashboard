"use client";

import { Button, Modal, ModalActions, ModalTitle } from "@/components/ui";
import type { Agency } from "@/features/admin/agencies/data/agency";

export function SuspendAgencyDialog({
  agency,
  onClose,
  onConfirm,
}: {
  agency: Agency | null;
  onClose: () => void;
  onConfirm: (agency: Agency) => void;
}) {
  return (
    <Modal open={agency !== null} onClose={onClose} closeButton>
      {agency && (
        <>
          <ModalTitle>Suspend {agency.name}?</ModalTitle>
          <p className="mt-2 text-[16px] leading-6 text-ink-tertiary">
            All {agency.agents} agent accounts are signed out and cannot register bookings or redeem rewards until you lift the suspension.
          </p>
          <ModalActions>
            <Button size="lg" onClick={onClose}>Cancel</Button>
            <Button size="lg" variant="danger" onClick={() => onConfirm(agency)}>
              Suspend access
            </Button>
          </ModalActions>
        </>
      )}
    </Modal>
  );
}
