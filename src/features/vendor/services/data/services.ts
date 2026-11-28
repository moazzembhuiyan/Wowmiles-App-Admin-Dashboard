import type { PillTone } from "@/components/ui";

export const SERVICE_TYPES = ["Flight", "Add-on", "Contract"] as const;
export type ServiceType = (typeof SERVICE_TYPES)[number];

export type ServiceStatus = "Live" | "Pending review" | "Paused" | "Draft";

export type Service = {
  id: string;
  name: string;
  code: string;
  type: ServiceType;
  /** Comma-separated IATA codes or place names. */
  destinations: string;
  /** Commission percentage; null when the rate is not set yet. */
  rate: number | null;
  status: ServiceStatus;
  /** Terms shown to agents at booking. */
  conditions: string;
  /** Admin note from the last rejection, if any. */
  reviewNote: string;
  availableFrom: string;
  /** Empty means no end date. */
  availableUntil: string;
  lastEdited: string;
};

export const STATUS_TONE: Record<ServiceStatus, PillTone> = {
  Live: "success",
  "Pending review": "warning",
  Paused: "neutral",
  Draft: "neutral",
};

export const TYPE_FILTERS = ["All types", ...SERVICE_TYPES] as const;

/** Miles issued per €1 of commission, set by the platform. */
export const MILES_PER_EURO = 7.5;

export const formatRate = (rate: number | null) => (rate === null ? "Not set" : `${rate}%`);

export function formatDate(iso: string): string {
  if (!iso) return "No end date";
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}
