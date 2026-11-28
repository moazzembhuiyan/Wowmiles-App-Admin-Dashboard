export type EventInfo = {
  id: string;
  name: string;
  venue: string;
  runs: string;
  endsOn: string;
  /** Euro; null when the event has no budget. */
  budget: number | null;
  /** Miles still available to award; null means unlimited. */
  remainingMiles: number | null;
  checkedIn: number;
  milesAwarded: number;
  /** Miles amounts that can be awarded (one value in fixed mode). */
  presets: number[];
  fixed: boolean;
};

export type Agent = {
  /** Registration id sent to the award call. */
  registrationId: string;
  name: string;
  agency: string;
  tier: string;
  publicId: string;
};

export type Award = { name: string; agency: string; time: string; miles: number };

/** Result of a lookup that cannot lead to an award. */
export type ScanProblem = {
  state: "Already awarded" | "Budget exhausted" | "Not authorised" | "Code not recognised";
  message: string;
};

export const clockTime = (date = new Date()) =>
  date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
