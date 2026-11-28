import { Pill, type PillTone } from "@/components/ui";
import type { ReservationStatus } from "../data/reservations";

const TONES: Record<ReservationStatus, PillTone> = {
  "Awaiting you": "warning",
  "With Beverly": "info",
  Confirmed: "success",
  Rejected: "error",
  Cancelled: "neutral",
};

export function ReservationStatusPill({ status }: { status: ReservationStatus }) {
  return <Pill tone={TONES[status]}>{status}</Pill>;
}
