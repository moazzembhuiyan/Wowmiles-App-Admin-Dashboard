import { Pill, type PillTone } from "@/components/ui";
import type { ListingStatus } from "../data/listings";

const tones: Record<ListingStatus, PillTone> = {
  Live: "success",
  Paused: "neutral",
  "In review": "warning",
};

export function ListingStatusPill({ status }: { status: ListingStatus }) {
  return <Pill tone={tones[status]}>{status}</Pill>;
}
