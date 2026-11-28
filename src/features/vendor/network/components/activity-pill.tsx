import { Pill, type PillTone } from "@/components/ui";
import type { AgencyActivity } from "../data/agencies";

const TONES: Record<AgencyActivity, PillTone> = {
  Active: "success",
  Lapsed: "warning",
  "Never sold": "neutral",
};

export function ActivityPill({ activity }: { activity: AgencyActivity }) {
  return <Pill tone={TONES[activity]}>{activity}</Pill>;
}
