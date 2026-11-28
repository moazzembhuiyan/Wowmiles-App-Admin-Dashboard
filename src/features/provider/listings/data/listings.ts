export type ListingStatus = "Live" | "Paused" | "In review";
export type Confirmation = "You confirm" | "Instant voucher";

/** Backend reward categories. */
export const categories = ["Experience", "Travel", "Merch"] as const;
export type Category = (typeof categories)[number];

/** What the agent must send when redeeming; only allowed for "You confirm" listings. */
export type RequiredInfo = {
  preferredDate: boolean;
  secondChoiceDate: boolean;
  endDate: boolean;
  guests: boolean;
  pickup: boolean;
  notes: boolean;
};

export const REQUIRED_INFO_LABELS: Record<keyof RequiredInfo, string> = {
  preferredDate: "Date",
  secondChoiceDate: "Second date",
  endDate: "End date",
  guests: "Guest names",
  pickup: "Pick-up",
  notes: "Notes",
};

export type Listing = {
  /** Backend id. */
  id: string;
  publicId: string;
  title: string;
  category: Category;
  location: string;
  /** Short place shown under the title in lists, e.g. "Dubai". */
  place: string;
  duration: string;
  description: string;
  /** Live miles price; 0 until Beverly sets it. Read-only for providers. */
  miles: number;
  /** What the provider suggested; the only price a provider can send. */
  proposedMiles: number | null;
  settleEuro: number;
  confirmation: Confirmation;
  confirmationWindow: string;
  status: ListingStatus;
  /** Raw backend status, e.g. draft or rejected. */
  rawStatus: string;
  /** Draft and rejected listings can be edited and sent for review. */
  editable: boolean;
  reviewNote: string;
  included: string;
  notIncluded: string;
  cancellationHours: number;
  requiredInfo: RequiredInfo;
  canPause: boolean;
  canResume: boolean;
};

/** The fields a provider can edit on the detail page. */
export type ListingDraft = Pick<
  Listing,
  | "title"
  | "category"
  | "location"
  | "duration"
  | "description"
  | "included"
  | "notIncluded"
  | "cancellationHours"
  | "requiredInfo"
  | "proposedMiles"
>;

/** Miles and settlement are set by Beverly; new listings show a placeholder until then. */
export const euro = (value: number) => (value > 0 ? `€${value.toFixed(2)}` : "Pending");
export const formatMiles = (value: number) => (value > 0 ? value.toLocaleString("en-US") : "Pending");

/** "3 hours", "90 minutes" or "2 days" to minutes; null when it cannot be read. */
export function parseDuration(text: string): number | null {
  const m = /^\s*(\d+(?:\.\d+)?)\s*(m|min|mins|minutes?|h|hr|hrs|hours?|d|days?)\s*$/i.exec(text);
  if (!m) return null;
  const n = Number(m[1]);
  const unit = m[2].toLowerCase();
  const minutes = unit.startsWith("m") ? n : unit.startsWith("h") ? n * 60 : n * 1440;
  const rounded = Math.round(minutes);
  return rounded >= 1 && rounded <= 20160 ? rounded : null;
}

export function formatDuration(minutes: number | null): string {
  if (!minutes) return "";
  if (minutes % 1440 === 0) return `${minutes / 1440} ${minutes === 1440 ? "day" : "days"}`;
  if (minutes % 60 === 0) return `${minutes / 60} ${minutes === 60 ? "hour" : "hours"}`;
  return `${minutes} minutes`;
}
