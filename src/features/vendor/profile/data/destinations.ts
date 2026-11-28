export type DestinationStatus = "Live" | "Paused";

export type Destination = {
  id: string;
  name: string;
  code: string;
  country: string;
  type: "Hub" | "Destination";
  reservations: number;
  /** Tracked booking value in euros. */
  value: number;
  status: DestinationStatus;
};

export const DESTINATION_FILTERS = ["All", "Live", "Paused"] as const;

/** Sample destinations; the real list has 140 entries. */
export const TOTAL_DESTINATIONS = 140;

export const destinations: Destination[] = [
  { id: "dxb", name: "Dubai", code: "DXB · hub", country: "United Arab Emirates", type: "Hub", reservations: 96, value: 204_100, status: "Live" },
  { id: "lhr", name: "London Heathrow", code: "LHR", country: "United Kingdom", type: "Destination", reservations: 62, value: 148_600, status: "Live" },
  { id: "bkk", name: "Bangkok", code: "BKK", country: "Thailand", type: "Destination", reservations: 41, value: 92_400, status: "Live" },
  { id: "syd", name: "Sydney", code: "SYD", country: "Australia", type: "Destination", reservations: 38, value: 106_200, status: "Live" },
  { id: "mxp", name: "Milan Malpensa", code: "MXP", country: "Italy", type: "Destination", reservations: 29, value: 41_800, status: "Live" },
  { id: "cai", name: "Cairo", code: "CAI", country: "Egypt", type: "Destination", reservations: 18, value: 19_300, status: "Paused" },
  { id: "sin", name: "Singapore", code: "SIN", country: "Singapore", type: "Destination", reservations: 27, value: 63_900, status: "Live" },
  { id: "hnd", name: "Tokyo Haneda", code: "HND", country: "Japan", type: "Destination", reservations: 22, value: 71_500, status: "Live" },
  { id: "cdg", name: "Paris Charles de Gaulle", code: "CDG", country: "France", type: "Destination", reservations: 19, value: 38_700, status: "Live" },
  { id: "ist", name: "Istanbul", code: "IST", country: "Turkey", type: "Destination", reservations: 14, value: 22_100, status: "Paused" },
  { id: "mle", name: "Malé", code: "MLE", country: "Maldives", type: "Destination", reservations: 12, value: 54_300, status: "Live" },
  { id: "bom", name: "Mumbai", code: "BOM", country: "India", type: "Destination", reservations: 9, value: 12_800, status: "Live" },
];
