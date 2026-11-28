export type Tier = "Silver" | "Gold" | "Platinum";
export type ConsultantStatus = "Awaiting verification" | "Active" | "Rejected" | "Suspended";
export type ConsultantBucket = "pending" | "active" | "rejected";

export type Consultant = {
  id: string;
  name: string;
  email: string;
  agency: string;
  tier: Tier;
  bookings: number;
  miles: number;
  milesTone: "warning" | "error" | "success";
  pendingBookings: number;
  statusPoints: number;
  courses: number;
  certificates: number;
  joined: string;
  verified: string;
  wallet: string;
  lastBooking: string;
  lastSignIn: string;
  status: ConsultantStatus;
  badges: { title: string; sub: string; state: string }[];
};

export const TIER_THRESHOLDS = { Gold: 3000, Platinum: 8000 } as const;

export function pointsToNextTier(points: number) {
  if (points >= TIER_THRESHOLDS.Platinum) return null;
  if (points >= TIER_THRESHOLDS.Gold) return { tier: "Platinum", gap: TIER_THRESHOLDS.Platinum - points };
  return { tier: "Gold", gap: TIER_THRESHOLDS.Gold - points };
}

const defaultBadges: Consultant["badges"] = [
  { title: "Emirates Cabin Specialist", sub: "Earned 19 October 2026", state: "Certificate" },
  { title: "MSC Fleet Specialist", sub: "Earned 4 September 2026", state: "Certificate" },
  { title: "Global Brand Ambassador", sub: "Awarded by an admin, not earned", state: "Not held" },
];

type Seed = Omit<Consultant, "badges" | "pendingBookings" | "wallet" | "verified" | "lastBooking" | "lastSignIn" | "joined" | "courses" | "certificates"> &
  Partial<Pick<Consultant, "pendingBookings" | "courses" | "certificates" | "joined" | "lastBooking" | "lastSignIn" | "badges">>;

const seeds: Seed[] = [
  { id: "prosenjit-banik", name: "Prosenjit Banik", email: "prosenjit@gulfhorizon.ae", agency: "Gulf Horizon Travel", tier: "Gold", bookings: 48, miles: 3390, milesTone: "warning", statusPoints: 5240, status: "Awaiting verification", pendingBookings: 1, courses: 3, certificates: 2, joined: "March 2026", lastBooking: "2 November 2026", lastSignIn: "Today, 08:40" },
  { id: "mariam-al-fahim", name: "Mariam Al Fahim", email: "mariam@pearlvoyages.ae", agency: "Pearl Voyages", tier: "Platinum", bookings: 112, miles: 8120, milesTone: "warning", statusPoints: 11400, status: "Awaiting verification", courses: 7, certificates: 5, joined: "January 2026" },
  { id: "thomas-keller", name: "Thomas Keller", email: "thomas@nordicvoyages.no", agency: "Nordic Voyages AS", tier: "Silver", bookings: 9, miles: 640, milesTone: "warning", statusPoints: 980, status: "Awaiting verification", courses: 1, certificates: 0, joined: "September 2026" },
  { id: "sofia-marchetti", name: "Sofia Marchetti", email: "sofia@levanttravel.lb", agency: "Levant Travel Co.", tier: "Gold", bookings: 61, miles: 2050, milesTone: "error", statusPoints: 4310, status: "Awaiting verification", courses: 4, certificates: 3, joined: "February 2026" },
  { id: "daniel-okafor", name: "Daniel Okafor", email: "daniel@beverlytravel.co.uk", agency: "Beverly Travel Ltd.", tier: "Silver", bookings: 4, miles: 120, milesTone: "success", statusPoints: 410, status: "Awaiting verification", courses: 0, certificates: 0, joined: "October 2026" },
  { id: "leila-haddad", name: "Leila Haddad", email: "leila@gulfhorizon.ae", agency: "Gulf Horizon Travel", tier: "Platinum", bookings: 97, miles: 5480, milesTone: "success", statusPoints: 9020, status: "Awaiting verification", courses: 6, certificates: 4, joined: "December 2025" },
  { id: "karim-nader", name: "Karim Nader", email: "karim@levanttravel.lb", agency: "Levant Travel Co.", tier: "Silver", bookings: 22, miles: -69, milesTone: "error", statusPoints: 2940, status: "Active", courses: 2, certificates: 1, joined: "April 2026" },
  { id: "dana-faraj", name: "Dana Faraj", email: "dana@gulfhorizon.ae", agency: "Gulf Horizon Travel", tier: "Silver", bookings: 18, miles: 1860, milesTone: "success", statusPoints: 2410, status: "Active", courses: 2, certificates: 1, joined: "May 2026" },
  { id: "omar-haddad", name: "Omar Haddad", email: "omar@pearlvoyages.ae", agency: "Pearl Voyages", tier: "Platinum", bookings: 131, miles: 9120, milesTone: "success", statusPoints: 11400, status: "Active", courses: 8, certificates: 6, joined: "November 2025" },
  { id: "layla-mansour", name: "Layla Mansour", email: "layla@beverlytravel.co.uk", agency: "Beverly Travel Ltd.", tier: "Silver", bookings: 11, miles: 640, milesTone: "success", statusPoints: 980, status: "Active", courses: 1, certificates: 1, joined: "July 2026" },
  { id: "ines-moreau", name: "Inès Moreau", email: "ines@nordicvoyages.no", agency: "Nordic Voyages AS", tier: "Platinum", bookings: 74, miles: 4210, milesTone: "success", statusPoints: 8120, status: "Active", courses: 5, certificates: 4, joined: "March 2026" },
  { id: "tomas-novak", name: "Tomas Novak", email: "tomas@balticsun.lv", agency: "Baltic Sun Tours", tier: "Gold", bookings: 31, miles: -120, milesTone: "error", statusPoints: 3320, status: "Rejected", courses: 2, certificates: 1, joined: "June 2026" },
];

export const consultants: Consultant[] = seeds.map((s) => ({
  pendingBookings: 0,
  courses: 0,
  certificates: 0,
  joined: "March 2026",
  lastBooking: "28 October 2026",
  lastSignIn: "Yesterday, 17:12",
  badges: defaultBadges,
  ...s,
  verified: "12 March 2026",
  wallet: "Individual",
}));

export function getConsultant(id: string) {
  return consultants.find((c) => c.id === id);
}

export function consultantBucket(status: ConsultantStatus): ConsultantBucket {
  if (status === "Awaiting verification") return "pending";
  if (status === "Active") return "active";
  return "rejected";
}

export const consultantTabs = [
  { key: "pending", label: "Awaiting verification", count: 12 },
  { key: "active", label: "Active", count: 1196 },
  { key: "rejected", label: "Rejected", count: 32 },
] as const;

export const suspendReasons = [
  "Duplicate bookings under review",
  "Suspected fraudulent activity",
  "Agency requested suspension",
  "Terms of service breach",
];

export const nf = (n: number) => n.toLocaleString("en").replace("-", "−");
