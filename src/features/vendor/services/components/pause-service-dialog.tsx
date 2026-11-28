import { ConfirmModal } from "@/components/ui";
import type { Service } from "../data/services";

/** Confirmation before a live service stops taking new bookings. */
export function PauseServiceDialog({
  service,
  onConfirm,
  onCancel,
}: {
  service: Service | null;
  onConfirm: (service: Service) => void;
  onCancel: () => void;
}) {
  return (
    <ConfirmModal
      open={service !== null}
      title={`Pause ${service?.name ?? "service"}?`}
      body="Agents will no longer be able to book it. Miles already earned on past bookings are never taken back, and you can resume it at any time."
      confirmLabel="Pause service"
      danger
      onConfirm={() => service && onConfirm(service)}
      onCancel={onCancel}
    />
  );
}
