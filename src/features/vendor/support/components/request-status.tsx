import { Pill, type PillTone } from "@/components/ui";
import type { RequestStatus } from "../data/support";

const tones: Record<RequestStatus, PillTone> = { Open: "success", "Waiting on Beverly": "warning", Closed: "neutral" };

export function RequestStatusPill({ status }: { status: RequestStatus }) {
  return <Pill tone={tones[status]}>{status}</Pill>;
}
