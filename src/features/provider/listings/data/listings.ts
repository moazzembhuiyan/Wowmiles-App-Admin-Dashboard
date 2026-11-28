export type ListingStatus = "Live" | "Paused" | "In review";
export type Confirmation = "You confirm" | "Instant voucher";

export const categories = ["Experience", "Wellness", "Dining", "Travel", "Stay"] as const;
export type Category = (typeof categories)[number];

export type Listing = {
  id: string;
  title: string;
  category: Category;
  location: string;
  /** Short place shown under the title in lists, e.g. "Dubai". */
  place: string;
  duration: string;
  description: string;
  miles: number;
  settleEuro: number;
  confirmation: Confirmation;
  confirmationWindow: string;
  status: ListingStatus;
  liveSince?: string;
  included: string;
  notIncluded: string;
  cancellationHours: number;
  needFromAgent: string;
};

/** The fields a provider can edit on the detail page. */
export type ListingDraft = Pick<
  Listing,
  "title" | "category" | "location" | "duration" | "description" | "included" | "notIncluded" | "cancellationHours" | "needFromAgent"
>;

export const listings: Listing[] = [
  {
    id: "desert-safari",
    title: "Desert safari for two",
    category: "Experience",
    location: "Dubai, United Arab Emirates",
    place: "Dubai",
    duration: "4 hours",
    description: "Dune drive, camel ride and a barbecue dinner under the stars, with hotel pick-up across Dubai.",
    miles: 1200,
    settleEuro: 96,
    confirmation: "You confirm",
    confirmationWindow: "Within 48 hours",
    status: "Live",
    liveSince: "1 Mar 2026",
    included: "Transfer, dinner, guide",
    notIncluded: "Alcohol, personal spend",
    cancellationHours: 48,
    needFromAgent: "Date, guest names, pick-up",
  },
  {
    id: "spa-day",
    title: "Spa day · half day",
    category: "Wellness",
    location: "The Palm, Dubai",
    place: "The Palm",
    duration: "3 hours",
    description: "Massage, steam room and lunch at the resort spa, with towels and robes provided.",
    miles: 900,
    settleEuro: 72,
    confirmation: "You confirm",
    confirmationWindow: "Within 48 hours",
    status: "Live",
    liveSince: "12 Mar 2026",
    included: "Massage, lunch, spa access",
    notIncluded: "Extra treatments",
    cancellationHours: 24,
    needFromAgent: "Date, guest names",
  },
  {
    id: "dhow-dinner",
    title: "Private dhow dinner",
    category: "Dining",
    location: "Dubai Creek, Dubai",
    place: "Dubai Creek",
    duration: "Evening",
    description: "Three-course dinner on a private dhow cruising the creek, with live oud music.",
    miles: 2400,
    settleEuro: 192,
    confirmation: "You confirm",
    confirmationWindow: "Within 48 hours",
    status: "Live",
    liveSince: "2 Apr 2026",
    included: "Dinner, soft drinks, music",
    notIncluded: "Alcohol, gratuity",
    cancellationHours: 72,
    needFromAgent: "Date, guest names, dietary needs",
  },
  {
    id: "lounge-pass",
    title: "Lounge access pass",
    category: "Travel",
    location: "Dubai International Airport (DXB)",
    place: "DXB",
    duration: "One visit",
    description: "Single-entry lounge access with food, drinks and fast Wi-Fi before departure.",
    miles: 400,
    settleEuro: 32,
    confirmation: "Instant voucher",
    confirmationWindow: "Instant",
    status: "Live",
    liveSince: "20 Apr 2026",
    included: "Entry, buffet, soft drinks",
    notIncluded: "Spirits, spa services",
    cancellationHours: 0,
    needFromAgent: "Flight number, guest name",
  },
  {
    id: "balloon-flight",
    title: "Sunrise balloon flight",
    category: "Experience",
    location: "Dubai, United Arab Emirates",
    place: "Dubai",
    duration: "3 hours",
    description: "Hot-air balloon flight over the desert at sunrise, followed by a breakfast in a Bedouin camp.",
    miles: 3600,
    settleEuro: 288,
    confirmation: "You confirm",
    confirmationWindow: "Within 48 hours",
    status: "Paused",
    liveSince: "5 May 2026",
    included: "Flight, breakfast, transfer",
    notIncluded: "Photo package",
    cancellationHours: 72,
    needFromAgent: "Date, guest names, weights",
  },
  {
    id: "desert-stay",
    title: "Two-night desert stay",
    category: "Stay",
    location: "Al Maha Desert Resort, Dubai",
    place: "Al Maha",
    duration: "2 nights",
    description: "Private suite with pool, breakfast and an evening nature drive across the conservation reserve.",
    miles: 12000,
    settleEuro: 960,
    confirmation: "You confirm",
    confirmationWindow: "Within 48 hours",
    status: "In review",
    included: "Suite, breakfast, nature drive",
    notIncluded: "Dinner, spa treatments",
    cancellationHours: 168,
    needFromAgent: "Dates, guest names, passport details",
  },
];

export function findListing(id: string) {
  return listings.find((l) => l.id === id);
}

/** Miles and settlement are set by Beverly; new listings show a placeholder until then. */
export const euro = (value: number) => (value > 0 ? `€${value.toFixed(2)}` : "Pending");
export const formatMiles = (value: number) => (value > 0 ? value.toLocaleString("en-US") : "Pending");
