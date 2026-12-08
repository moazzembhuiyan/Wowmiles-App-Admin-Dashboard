export type ReservationStatus = "Awaiting you" | "With Beverly" | "Confirmed" | "Rejected" | "Cancelled";

export type Reservation = {
  /** Public id, e.g. WM-10234. */
  id: string;
  /** Backend id used for API calls. */
  claimId: string;
  /** Booking title as the agent registered it. */
  flight: string;
  registered: string;
  agency: string;
  agent: string;
  tier: "Platinum" | "Gold" | "Silver";
  service: string;
  value: number; // EUR
  status: ReservationStatus;
  /** Reservations this agency has made with the vendor in the last 12 months. */
  agencyReservations: number;
  rejectedBefore: number;
  miles: number;
  /** Commission the vendor funds for this reservation, EUR. */
  commission: number;
  ratePct: number;
  /** The vendor's own booking reference. */
  ref: string;
  travel: string;
  verifyBy: string;
  daysLeft: number | null;
  proof: { amount: number; paidOn: string; cardLast4: string } | null;
};

export const eur = (n: number) => `€${n.toLocaleString("en", { maximumFractionDigits: 0 })}`;
export const eurCents = (n: number) => `€${n.toFixed(2)}`;

/** Still needs a decision, either from the vendor or from WowMiles on their behalf. */
export const isOpen = (status: ReservationStatus) => status === "Awaiting you" || status === "With Beverly";

/** Payload of a rejection, as the backend takes it. */
export type RejectInput = {
  reasonCode: string;
  details: string;
  correctAmount?: number;
  /** Private url of an uploaded proof, from `/vendor/reservations/upload`. */
  evidence?: { url: string; name: string; size: number };
};
