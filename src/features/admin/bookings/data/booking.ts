export type BookingStatus = "Overdue" | "Awaiting supplier" | "Confirmed";

export type Booking = {
  id: string; // reference, also the route id
  agency: string;
  agencyCity: string;
  agent: string;
  property: string;
  supplier: string;
  service: string;
  value: number; // EUR
  aed: number;
  waitingDays: number;
  status: BookingStatus;
  supplierRef: string;
  travel: string;
  registered: string;
  file: string;
  reminders: string;
};

/** Miles earned per EUR of booking value (0.5% commission x 7.5 miles per EUR of commission). */
export const MILES_PER_EUR = 0.0375;
export const COMMISSION_RATE = 0.005;

export const milesFor = (value: number) => Math.floor(value * MILES_PER_EUR);
export const commissionFor = (value: number) => Math.round(value * COMMISSION_RATE);
export const eur = (n: number) => `€${n.toLocaleString("en")}`;

type Seed = Pick<
  Booking,
  "id" | "agency" | "supplier" | "service" | "value" | "waitingDays" | "status"
>;

const seeds: Seed[] = [
  { id: "WM-48155", agency: "Levant Travel Co.", supplier: "Emirates", service: "Economy Saver", value: 960, waitingDays: 9, status: "Overdue" },
  { id: "WM-48142", agency: "Beverly Travel Ltd.", supplier: "Hilton", service: "Garden Inn Dubai", value: 410, waitingDays: 8, status: "Overdue" },
  { id: "WM-48121", agency: "Pearl Voyages", supplier: "Qatar Airways", service: "Business Flex", value: 6300, waitingDays: 8, status: "Overdue" },
  { id: "WM-48118", agency: "Gulf Horizon Travel", supplier: "Anantara", service: "Sunset Villa", value: 2750, waitingDays: 11, status: "Overdue" },
  { id: "WM-48102", agency: "Nordic Voyages AS", supplier: "Emirates", service: "Premium Economy", value: 1380, waitingDays: 10, status: "Overdue" },
  { id: "WM-48097", agency: "Levant Travel Co.", supplier: "Hilton", service: "Conrad Abu Dhabi", value: 5200, waitingDays: 12, status: "Overdue" },
  { id: "WM-48081", agency: "Pearl Voyages", supplier: "MSC Cruises", service: "Mediterranean 7 nights", value: 3900, waitingDays: 13, status: "Overdue" },
  { id: "WM-48066", agency: "Beverly Travel Ltd.", supplier: "Qatar Airways", service: "Economy Classic", value: 780, waitingDays: 10, status: "Overdue" },
  { id: "WM-48160", agency: "Levant Travel Co.", supplier: "Hilton", service: "Conrad Abu Dhabi", value: 4100, waitingDays: 6, status: "Awaiting supplier" },
  { id: "WM-48198", agency: "Gulf Horizon Travel", supplier: "Emirates", service: "Business Saver", value: 1840, waitingDays: 4, status: "Awaiting supplier" },
  { id: "WM-48210", agency: "Beverly Travel Ltd.", supplier: "Hilton", service: "Al Habtoor City", value: 3200, waitingDays: 2, status: "Awaiting supplier" },
  { id: "WM-48224", agency: "Nordic Voyages AS", supplier: "Anantara", service: "Beach Suite", value: 2200, waitingDays: 3, status: "Awaiting supplier" },
  { id: "WM-48231", agency: "Pearl Voyages", supplier: "Qatar Airways", service: "Business Flex", value: 5400, waitingDays: 1, status: "Awaiting supplier" },
  { id: "WM-48240", agency: "Levant Travel Co.", supplier: "MSC Cruises", service: "Fjords 5 nights", value: 1650, waitingDays: 5, status: "Awaiting supplier" },
  { id: "WM-48251", agency: "Beverly Travel Ltd.", supplier: "Emirates", service: "Economy Saver", value: 520, waitingDays: 2, status: "Awaiting supplier" },
  { id: "WM-48260", agency: "Gulf Horizon Travel", supplier: "Hilton", service: "Garden Inn Muscat", value: 1240, waitingDays: 1, status: "Awaiting supplier" },
  { id: "WM-47990", agency: "Beverly Travel Ltd.", supplier: "Emirates", service: "Economy Saver", value: 890, waitingDays: 0, status: "Confirmed" },
  { id: "WM-47975", agency: "Pearl Voyages", supplier: "Hilton", service: "Waldorf Astoria RAK", value: 6300, waitingDays: 0, status: "Confirmed" },
  { id: "WM-47961", agency: "Nordic Voyages AS", supplier: "Qatar Airways", service: "Business Flex", value: 4750, waitingDays: 0, status: "Confirmed" },
  { id: "WM-47940", agency: "Levant Travel Co.", supplier: "Anantara", service: "Dunes Retreat", value: 3100, waitingDays: 0, status: "Confirmed" },
  { id: "WM-47922", agency: "Gulf Horizon Travel", supplier: "MSC Cruises", service: "Red Sea 4 nights", value: 1120, waitingDays: 0, status: "Confirmed" },
  { id: "WM-47903", agency: "Beverly Travel Ltd.", supplier: "Hilton", service: "Stockholm Slussen", value: 960, waitingDays: 0, status: "Confirmed" },
];

const agents: Record<string, [string, string]> = {
  "Beverly Travel Ltd.": ["Prosenjit Banik", "Dhaka"],
  "Levant Travel Co.": ["Rania Haddad", "Beirut"],
  "Pearl Voyages": ["Mariam Al Suwaidi", "Doha"],
  "Gulf Horizon Travel": ["Omar Al Farsi", "Muscat"],
  "Nordic Voyages AS": ["Elin Larsson", "Stockholm"],
};

export const bookings: Booking[] = seeds.map((s, i) => {
  const [agent, agencyCity] = agents[s.agency];
  return {
    ...s,
    agent,
    agencyCity,
    property: `${s.supplier} ${s.service}`,
    aed: Math.round(s.value * 4),
    supplierRef: `${s.supplier.slice(0, 3).toUpperCase()}-${99212 + i * 37}-AB`,
    travel: "4–8 November 2026 · 4 nights",
    registered: "26 October 2026, 2:40 PM",
    file: "supplier-confirmation.pdf",
    reminders: "4 Nov and 7 Nov",
  };
});

// Fix up the featured booking from the design.
const featured = bookings.find((b) => b.id === "WM-48210");
if (featured) {
  featured.property = "Hilton Dubai Al Habtoor City";
  featured.supplierRef = "HIL-99212-AB";
  featured.waitingDays = 9;
  featured.status = "Overdue";
}

export function getBooking(id: string) {
  return bookings.find((b) => b.id === id);
}

export const correctionReasons = [
  "The amount paid does not match the evidence",
  "The booking reference is missing or unreadable",
  "The travel dates do not match",
  "The evidence is unreadable or incomplete",
  "Something else",
];

/* ---------- Appeals ---------- */

export type Appeal = {
  id: string;
  agency: string;
  agent: string;
  supplier: string;
  raised: string;
  miles: number;
  agentValue: number;
  supplierValue: number;
  waitingDays: number;
  rejectedOn: string;
  rejectedBy: string;
  reason: string;
  supplierSaid: string;
  supplierFile: string;
  supplierUploaded: string;
  agentSaid: string;
  agentFile: string;
  agentUploaded: string;
};

export const appeals: Appeal[] = [
  {
    id: "WM-48210",
    agency: "Beverly Travel Ltd.",
    agent: "Prosenjit Banik",
    supplier: "Hilton",
    raised: "7 Nov 2026",
    miles: 120,
    agentValue: 3200,
    supplierValue: 2900,
    waitingDays: 2,
    rejectedOn: "5 Nov 2026",
    rejectedBy: "Khalid Omar",
    reason: "Booking value does not match",
    supplierSaid:
      "Our folio for HIL-99212–AB totals AED 11,600 room-only. The agent appears to have included breakfast and transfers.",
    supplierFile: "hilton-folio-99212.pdf",
    supplierUploaded: "Uploaded 5 Nov",
    agentSaid:
      "The package was booked as a bundle at AED 12,800 and paid in one transaction. The confirmation email shows the full amount.",
    agentFile: "supplier-confirmation.pdf",
    agentUploaded: "Uploaded 7 Nov",
  },
  {
    id: "WM-48033",
    agency: "Pearl Voyages",
    agent: "Mariam Al Suwaidi",
    supplier: "Qatar Airways",
    raised: "6 Nov 2026",
    miles: 236,
    agentValue: 6300,
    supplierValue: 5600,
    waitingDays: 3,
    rejectedOn: "4 Nov 2026",
    rejectedBy: "Khalid Omar",
    reason: "Booking value does not match",
    supplierSaid: "The fare class was downgraded before travel and the difference was refunded.",
    supplierFile: "qr-refund-48033.pdf",
    supplierUploaded: "Uploaded 4 Nov",
    agentSaid: "The refund was for a separate add-on, not the fare itself.",
    agentFile: "invoice-48033.pdf",
    agentUploaded: "Uploaded 6 Nov",
  },
  {
    id: "WM-47998",
    agency: "Gulf Horizon Travel",
    agent: "Omar Al Farsi",
    supplier: "Emirates",
    raised: "4 Nov 2026",
    miles: 69,
    agentValue: 1840,
    supplierValue: 0,
    waitingDays: 5,
    rejectedOn: "2 Nov 2026",
    rejectedBy: "Amira Nasser",
    reason: "Travel did not take place",
    supplierSaid: "No boarding record exists for any passenger on this booking.",
    supplierFile: "ek-boarding-report.pdf",
    supplierUploaded: "Uploaded 2 Nov",
    agentSaid: "Passengers travelled on a rebooked flight number.",
    agentFile: "rebooking-email.pdf",
    agentUploaded: "Uploaded 4 Nov",
  },
  {
    id: "WM-47950",
    agency: "Nordic Voyages AS",
    agent: "Elin Larsson",
    supplier: "Hilton",
    raised: "3 Nov 2026",
    miles: 48,
    agentValue: 960,
    supplierValue: 880,
    waitingDays: 6,
    rejectedOn: "1 Nov 2026",
    rejectedBy: "Khalid Omar",
    reason: "Booking value does not match",
    supplierSaid: "City tax of €80 was added to the agent's total.",
    supplierFile: "hilton-folio-47950.pdf",
    supplierUploaded: "Uploaded 1 Nov",
    agentSaid: "City tax is part of the amount the guest paid.",
    agentFile: "guest-receipt.pdf",
    agentUploaded: "Uploaded 3 Nov",
  },
];

/* ---------- Reversals ---------- */

export type ReversalStatus = "To process" | "Nothing to recover" | "Completed" | "Partly recovered";
export type Reversal = {
  id: string;
  agency: string;
  supplier: string;
  issued: number;
  unspent: number;
  credit: number;
  status: ReversalStatus;
  cancelled: string;
};

export const reversalTabs: { label: "To process" | "Partly recovered" | "Completed"; count: number }[] = [
  { label: "To process", count: 8 },
  { label: "Partly recovered", count: 19 },
  { label: "Completed", count: 112 },
];

const rev = (
  id: string,
  agency: string,
  supplier: string,
  issued: number,
  unspent: number,
  status: ReversalStatus,
  cancelled = "3 Nov 2026",
): Reversal => ({
  id,
  agency,
  supplier,
  issued,
  unspent,
  credit: unspent * 0.1,
  status,
  cancelled,
});

export const reversals: Reversal[] = [
  rev("WM-47812", "Gulf Horizon Travel", "Emirates", 69, 69, "To process"),
  rev("WM-47655", "Pearl Voyages", "Hilton", 92, 40, "To process"),
  rev("WM-47401", "Levant Travel Co.", "Qatar Airways", 315, 0, "Nothing to recover"),
  rev("WM-47390", "Beverly Travel Ltd.", "Hilton", 120, 120, "To process", "4 Nov 2026"),
  rev("WM-47377", "Nordic Voyages AS", "Anantara", 48, 48, "To process", "4 Nov 2026"),
  rev("WM-47352", "Gulf Horizon Travel", "Emirates", 205, 150, "To process", "5 Nov 2026"),
  rev("WM-46744", "Gulf Horizon Travel", "Emirates", 48, 12, "Partly recovered", "28 Oct 2026"),
  rev("WM-46710", "Pearl Voyages", "Qatar Airways", 236, 90, "Partly recovered", "27 Oct 2026"),
  rev("WM-46688", "Levant Travel Co.", "Hilton", 153, 60, "Partly recovered", "27 Oct 2026"),
  rev("WM-47210", "Beverly Travel Ltd.", "Emirates", 126, 126, "Completed", "20 Oct 2026"),
  rev("WM-46988", "Nordic Voyages AS", "Hilton", 205, 205, "Completed", "18 Oct 2026"),
  rev("WM-46901", "Pearl Voyages", "Anantara", 74, 74, "Completed", "16 Oct 2026"),
  rev("WM-46877", "Beverly Travel Ltd.", "Qatar Airways", 301, 301, "Completed", "15 Oct 2026"),
  rev("WM-46852", "Levant Travel Co.", "Emirates", 58, 58, "Completed", "14 Oct 2026"),
  rev("WM-46830", "Gulf Horizon Travel", "MSC Cruises", 410, 410, "Completed", "12 Oct 2026"),
  rev("WM-46799", "Nordic Voyages AS", "Emirates", 88, 88, "Completed", "10 Oct 2026"),
];
