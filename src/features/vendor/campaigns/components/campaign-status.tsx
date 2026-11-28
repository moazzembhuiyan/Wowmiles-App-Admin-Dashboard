import { Pill, type PillTone } from "@/components/ui";
import type { CampaignStatus } from "../data/campaigns";

const tones: Record<CampaignStatus, PillTone> = {
  Running: "success",
  Paused: "warning",
  Scheduled: "info",
  "Needs a budget": "warning",
  "Budget spent": "neutral",
  Ended: "neutral",
};

export function CampaignStatusPill({ status }: { status: CampaignStatus }) {
  return <Pill tone={tones[status]}>{status}</Pill>;
}
