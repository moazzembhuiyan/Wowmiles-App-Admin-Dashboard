export type ReservationStatus = "Awaiting you" | "With Beverly" | "Confirmed" | "Rejected" | "Cancelled";

export type Reservation = {
  id: string;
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
};

/** Miles per EUR of booking value (0.5% commission funds 7.5 miles per EUR of commission). */
const MILES_PER_EUR = 0.0375;
export const COMMISSION_RATE = 0.005;

export const eur = (n: number) => `€${n.toLocaleString("en")}`;
export const eurCents = (n: number) => `€${n.toFixed(2)}`;
export const milesFor = (value: number) => Math.floor(value * MILES_PER_EUR);
export const commissionFor = (value: number) => value * COMMISSION_RATE;

/** Still needs a decision, either from the vendor or from WowMiles on their behalf. */
export const isOpen = (status: ReservationStatus) => status === "Awaiting you" || status === "With Beverly";

type Seed = Omit<Reservation, "agencyReservations">;

const seeds: Seed[] = [
  { id: "WM-48210", flight: "EK 204", registered: "2 Nov", agency: "Gulf Horizon Travel", agent: "Dana Faraj", tier: "Platinum", service: "Economy Saver", value: 1840, status: "Awaiting you" },
  { id: "WM-48188", flight: "EK 072", registered: "1 Nov", agency: "Pearl Voyages", agent: "Omar Haddad", tier: "Gold", service: "Business Saver", value: 2410, status: "Awaiting you" },
  { id: "WM-48155", flight: "EK 958", registered: "31 Oct", agency: "Levant Travel Co.", agent: "Rania Khoury", tier: "Silver", service: "Economy Saver", value: 960, status: "With Beverly" },
  { id: "WM-48101", flight: "EK 152", registered: "30 Oct", agency: "Nordic Voyages AS", agent: "Erik Solberg", tier: "Gold", service: "Economy Flex", value: 3120, status: "Confirmed" },
  { id: "WM-48044", flight: "EK 001", registered: "29 Oct", agency: "Beverly Travel Ltd.", agent: "Hana Mirza", tier: "Platinum", service: "First Class", value: 1260, status: "Confirmed" },
  { id: "WM-47990", flight: "EK 204", registered: "27 Oct", agency: "Adriatic Holidays", agent: "Luka Horvat", tier: "Silver", service: "Economy Saver", value: 740, status: "Rejected" },
  { id: "WM-47812", flight: "EK 072", registered: "24 Oct", agency: "Gulf Horizon Travel", agent: "Dana Faraj", tier: "Platinum", service: "Business Saver", value: 1840, status: "Cancelled" },
  { id: "WM-48031", flight: "EK 204", registered: "29 Oct", agency: "Adriatic Holidays", agent: "Luka Horvat", tier: "Silver", service: "Economy Saver", value: 880, status: "Awaiting you" },
  { id: "WM-48017", flight: "EK 072", registered: "28 Oct", agency: "Gulf Horizon Travel", agent: "Dana Faraj", tier: "Platinum", service: "Business Flex", value: 2950, status: "Awaiting you" },
  { id: "WM-48002", flight: "EK 958", registered: "28 Oct", agency: "Pearl Voyages", agent: "Omar Haddad", tier: "Gold", service: "Economy Flex", value: 1120, status: "Awaiting you" },
  { id: "WM-47996", flight: "EK 152", registered: "27 Oct", agency: "Levant Travel Co.", agent: "Rania Khoury", tier: "Silver", service: "Premium Economy", value: 1540, status: "Awaiting you" },
  { id: "WM-47971", flight: "EK 001", registered: "26 Oct", agency: "Nordic Voyages AS", agent: "Erik Solberg", tier: "Gold", service: "First Class", value: 5200, status: "Awaiting you" },
  { id: "WM-47958", flight: "EK 204", registered: "26 Oct", agency: "Beverly Travel Ltd.", agent: "Hana Mirza", tier: "Platinum", service: "Economy Saver", value: 740, status: "Awaiting you" },
  { id: "WM-47940", flight: "EK 072", registered: "25 Oct", agency: "Adriatic Holidays", agent: "Luka Horvat", tier: "Silver", service: "Business Saver", value: 2180, status: "Awaiting you" },
  { id: "WM-47925", flight: "EK 001", registered: "25 Oct", agency: "Gulf Horizon Travel", agent: "Dana Faraj", tier: "Platinum", service: "First Class", value: 4300, status: "Awaiting you" },
  { id: "WM-47911", flight: "EK 204", registered: "24 Oct", agency: "Levant Travel Co.", agent: "Rania Khoury", tier: "Silver", service: "Economy Saver", value: 820, status: "Awaiting you" },
  { id: "WM-48099", flight: "EK 152", registered: "30 Oct", agency: "Pearl Voyages", agent: "Omar Haddad", tier: "Gold", service: "Economy Flex", value: 1980, status: "Confirmed" },
  { id: "WM-47881", flight: "EK 958", registered: "22 Oct", agency: "Levant Travel Co.", agent: "Rania Khoury", tier: "Silver", service: "Economy Saver", value: 690, status: "Confirmed" },
];

export const reservations: Reservation[] = seeds.map((seed, i) => ({
  ...seed,
  agencyReservations: 24 + ((i * 37) % 130),
}));

export const getReservation = (id: string) => reservations.find((r) => r.id === id);

const ROUTES: Record<string, { route: string; travel: string }> = {
  "EK 204": { route: "Dubai → London", travel: "14 Mar 2027" },
  "EK 072": { route: "Dubai → New York", travel: "2 Apr 2027" },
  "EK 958": { route: "Dubai → Beirut", travel: "21 Feb 2027" },
  "EK 152": { route: "Dubai → Oslo", travel: "9 Mar 2027" },
  "EK 001": { route: "Dubai → Los Angeles", travel: "30 Jan 2027" },
};

export const routeFor = (r: Reservation) => ROUTES[r.flight];

/** The vendor's own booking reference, which the agent copied from the airline's site. */
export const vendorRef = (r: Reservation) => `EK-${r.id.slice(3)}-${r.flight.slice(3)}`;
