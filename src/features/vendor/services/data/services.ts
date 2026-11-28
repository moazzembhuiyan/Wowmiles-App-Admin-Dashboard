import type { PillTone } from "@/components/ui";

export const SERVICE_TYPES = ["Flight", "Add-on", "Contract"] as const;
export type ServiceType = (typeof SERVICE_TYPES)[number];

export type ServiceStatus = "Live" | "Pending review" | "Paused";

export type Service = {
  id: string;
  name: string;
  code: string;
  type: ServiceType;
  destinations: string;
  /** Commission percentage from the contract; null when agreed per deal. */
  rate: number | null;
  reservations: number;
  agencies: number;
  status: ServiceStatus;
  description: string;
  conditions: string;
  availableFrom: string;
  /** Empty means no end date. */
  availableUntil: string;
  lastEditedBy: string;
  lastEdited: string;
};

export const STATUS_TONE: Record<ServiceStatus, PillTone> = {
  Live: "success",
  "Pending review": "warning",
  Paused: "neutral",
};

export const TYPE_FILTERS = ["All types", ...SERVICE_TYPES] as const;

export const DESTINATION_OPTIONS = ["All 140 destinations", "Selected routes", "Hub cities", "A single destination"];

/** Average booking value used to derive tracked value on the detail page. */
const AVG_BOOKING_VALUE = 2004.2;
/** Miles issued per €1 of commission, set by the platform. */
export const MILES_PER_EURO = 7.5;
/** Shares of a service's reservations booked by its top four agencies. */
const TOP_AGENCY_SHARES = [0.218, 0.169, 0.134, 0.113];
const TOP_AGENCIES = [
  { name: "Gulf Horizon Travel", city: "Dubai" },
  { name: "Pearl Voyages", city: "Doha" },
  { name: "Beverly Travel Ltd.", city: "London" },
  { name: "Nordic Voyages AS", city: "Oslo" },
];

const base = { lastEditedBy: "Farah Saeed", lastEdited: "12 Oct 2026", availableUntil: "" };

export const services: Service[] = [
  {
    ...base,
    id: "economy-saver",
    name: "Economy Saver",
    code: "EK-ECO-SV",
    type: "Flight",
    destinations: "All 140",
    rate: 0.5,
    reservations: 142,
    agencies: 38,
    status: "Live",
    description: "Lowest Economy fare, changes not permitted",
    conditions: "No changes, no refunds",
    availableFrom: "2026-01-01",
  },
  {
    ...base,
    id: "economy-flex",
    name: "Economy Flex",
    code: "EK-ECO-FX",
    type: "Flight",
    destinations: "All 140",
    rate: 0.5,
    reservations: 88,
    agencies: 29,
    status: "Live",
    description: "Economy fare with free date changes",
    conditions: "One free change per ticket",
    availableFrom: "2026-01-01",
  },
  {
    ...base,
    id: "business-saver",
    name: "Business Saver",
    code: "EK-BUS-SV",
    type: "Flight",
    destinations: "All 140",
    rate: 0.8,
    reservations: 54,
    agencies: 21,
    status: "Live",
    description: "Entry Business fare with lounge access",
    conditions: "Changes with a fee, no refunds",
    availableFrom: "2026-01-01",
  },
  {
    ...base,
    id: "first-class",
    name: "First Class",
    code: "EK-FST",
    type: "Flight",
    destinations: "38 routes",
    rate: 1,
    reservations: 11,
    agencies: 7,
    status: "Live",
    description: "Private suite on long-haul routes",
    conditions: "Fully flexible",
    availableFrom: "2026-03-01",
  },
  {
    ...base,
    id: "chauffeur-transfer",
    name: "Chauffeur transfer",
    code: "EK-CHF",
    type: "Add-on",
    destinations: "Hub cities",
    rate: 0.5,
    reservations: 27,
    agencies: 12,
    status: "Live",
    description: "Door-to-door chauffeur at either end of the trip",
    conditions: "Book 24 hours ahead",
    availableFrom: "2026-02-01",
  },
  {
    ...base,
    id: "dubai-connect-hotel",
    name: "Dubai Connect hotel",
    code: "EK-DXB-CN",
    type: "Add-on",
    destinations: "Dubai",
    rate: 0.5,
    reservations: 0,
    agencies: 0,
    status: "Pending review",
    description: "Stopover hotel night for connecting passengers",
    conditions: "Valid for connections under 24 hours",
    availableFrom: "2026-12-01",
  },
  {
    ...base,
    id: "group-bookings",
    name: "Group bookings 10+",
    code: "EK-GRP",
    type: "Contract",
    destinations: "All 140",
    rate: null,
    reservations: 6,
    agencies: 4,
    status: "Paused",
    description: "Negotiated group fares for ten or more travellers",
    conditions: "Deposit due within 7 days",
    availableFrom: "2026-01-01",
  },
];

export function getService(id: string): Service | undefined {
  return services.find((s) => s.id === id);
}

export const formatRate = (rate: number | null) => (rate === null ? "Agreed per deal" : `${rate}%`);

export function formatDate(iso: string): string {
  if (!iso) return "No end date";
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** Figures shown on a service's detail page, derived from its reservations. */
export function serviceInsights(service: Service) {
  const trackedValue = Math.round(service.reservations * AVG_BOOKING_VALUE);
  const commission = Math.round((trackedValue * (service.rate ?? 0)) / 100);
  return {
    trackedValue,
    commission,
    miles: Math.round(commission * MILES_PER_EURO),
    topAgencies: TOP_AGENCIES.map((agency, i) => {
      const reservations = Math.round(service.reservations * TOP_AGENCY_SHARES[i]);
      return { ...agency, reservations, value: Math.round(reservations * AVG_BOOKING_VALUE) };
    }).filter((agency) => agency.reservations > 0),
  };
}
