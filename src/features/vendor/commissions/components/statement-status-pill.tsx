import { Pill, type PillTone } from "@/components/ui";
import { STATUS_LABEL, type StatementStatus } from "../data/statements";

const TONES: Record<StatementStatus, PillTone> = {
  running: "neutral",
  due: "error",
  paid: "success",
  query: "warning",
};

export function StatementStatusPill({ status }: { status: StatementStatus }) {
  return <Pill tone={TONES[status]}>{STATUS_LABEL[status]}</Pill>;
}
