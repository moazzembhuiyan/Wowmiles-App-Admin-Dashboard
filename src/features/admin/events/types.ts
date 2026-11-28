export type EventStatus = "Live" | "Scheduled" | "Over limit" | "Closed" | "Cancelled";

export type EventRow = {
  id: string;
  name: string;
  venue: string;
  sponsor: string;
  dates: string;
  /** Euro, whole. */
  budget: number;
  /** Euro charged to the sponsor so far, whole. */
  awarded: number;
  status: EventStatus;
  /** Award rule: a fixed amount (min = max) or a range in steps. */
  award: { min: number; max: number; step: number };
  awardedMiles: number;
  awardedCount: number;
};

export type Attendee = {
  id: string;
  name: string;
  tier: string;
  agency: string;
  checkedIn: string;
  miles: number | null;
};

export type EventKpi = { label: string; value: string; sub: string; tone: "ink" | "error" };

export type AttendanceData = {
  attendees: Attendee[];
  attended: number;
  awardedMiles: number;
};

/** Prefilled values for the event form when editing; numbers are strings because they feed text inputs. */
export type EventFormValues = {
  id: string;
  name: string;
  type: string;
  venue: string;
  starts: string;
  ends: string;
  sponsor: string;
  miles: string;
  budget: string;
};
