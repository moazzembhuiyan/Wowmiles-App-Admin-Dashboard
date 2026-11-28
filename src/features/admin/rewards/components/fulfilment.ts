import type { PillTone } from "@/components/ui";
import type { FulfilmentStatus } from "@/features/admin/rewards/data/rewards";

export const fulfilmentTone: Record<FulfilmentStatus, PillTone> = {
  "To fulfil": "error",
  "With provider": "neutral",
  Shipped: "neutral",
  Delivered: "success",
  Refunded: "neutral",
};

/** A redemption can still be delivered or refunded until it reaches a final status. */
export const isOpenRedemption = (status: FulfilmentStatus) =>
  status === "To fulfil" || status === "With provider" || status === "Shipped";
