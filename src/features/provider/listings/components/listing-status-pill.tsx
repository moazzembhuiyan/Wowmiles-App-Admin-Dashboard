import { Pill, type PillTone } from "@/components/ui";
import type { ListingStatus } from "../data/listings";

const tones: Record<ListingStatus, PillTone> = {
  Live: "success",
  Paused: "neutral",
  "In review": "warning",
};

/** `raw` is the backend status; drafts and rejected listings share the "In review" tab but must not be labelled as in review. */
export function ListingStatusPill({ status, raw }: { status: ListingStatus; raw?: string }) {
  if (raw === "draft") return <Pill tone="neutral">Draft</Pill>;
  if (raw === "rejected") return <Pill tone="error">Changes requested</Pill>;
  return <Pill tone={tones[status]}>{status}</Pill>;
}
