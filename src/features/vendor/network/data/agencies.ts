import { allocate } from "@/features/vendor/commissions/data/numbers";
import { COMMISSION_RATE } from "@/features/vendor/commissions/data/statements";

export type AgencyActivity = "Active" | "Lapsed" | "Never sold";

export type AgencyReservation = { id: string; flight: string; date: string; state: string; value: number };

export type Agency = {
  id: string;
  name: string;
  city: string;
  country: string;
  tier: "Platinum" | "Gold" | "Silver";
  agents: number;
  activeAgents: number;
  reservations: number;
  value: number;
  /** Campaign spend you funded with this agency, in euros. */
  campaignSpend: number;
  lastBooking: string;
  activity: AgencyActivity;
  joined: string;
  firstSold: string;
  recent: AgencyReservation[];
};

type Seed = Omit<Agency, "id" | "recent" | "lastBooking" | "firstSold" | "campaignSpend" | "activeAgents"> & {
  lastBooking?: string;
  firstSold?: string;
  campaignSpend?: number;
  activeAgents?: number;
  recent?: [id: string, flight: string, date: string, state: string, value: number][];
};

const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const SEEDS: Seed[] = [
  {
    name: "Gulf Horizon Travel", city: "Dubai", country: "United Arab Emirates", tier: "Platinum", agents: 12, activeAgents: 9,
    reservations: 142, value: 284600, campaignSpend: 420, lastBooking: "2 Nov 2026", activity: "Active", joined: "Mar 2026", firstSold: "Apr 2026",
    recent: [
      ["WM-48210", "EK 204", "2 Nov", "awaiting your confirmation", 1840],
      ["WM-48097", "EK 072", "29 Oct", "confirmed", 2410],
      ["WM-47988", "EK 001", "26 Oct", "confirmed", 3120],
    ],
  },
  {
    name: "Pearl Voyages", city: "Doha", country: "Qatar", tier: "Gold", agents: 8, activeAgents: 6, reservations: 96, value: 198200,
    campaignSpend: 310, lastBooking: "1 Nov 2026", activity: "Active", joined: "Mar 2026", firstSold: "May 2026",
    recent: [
      ["WM-48180", "EK 788", "1 Nov", "confirmed", 2290],
      ["WM-48044", "EK 713", "28 Oct", "confirmed", 1760],
    ],
  },
  {
    name: "Nordic Voyages AS", city: "Oslo", country: "Norway", tier: "Gold", agents: 6, activeAgents: 4, reservations: 74, value: 164900,
    campaignSpend: 190, lastBooking: "30 Oct 2026", activity: "Active", joined: "Apr 2026", firstSold: "May 2026",
    recent: [
      ["WM-48121", "EK 152", "30 Oct", "confirmed", 2540],
      ["WM-47990", "EK 161", "26 Oct", "confirmed", 1980],
    ],
  },
  {
    name: "Beverly Travel Ltd.", city: "London", country: "United Kingdom", tier: "Platinum", agents: 21, activeAgents: 11, reservations: 61,
    value: 142300, campaignSpend: 0, lastBooking: "29 Oct 2026", activity: "Active", joined: "Feb 2026", firstSold: "Mar 2026",
    recent: [
      ["WM-48102", "EK 002", "29 Oct", "confirmed", 3380],
      ["WM-47951", "EK 004", "25 Oct", "confirmed", 2760],
    ],
  },
  {
    name: "Sahara Journeys", city: "Cairo", country: "Egypt", tier: "Gold", agents: 7, activeAgents: 5, reservations: 88, value: 160400,
    campaignSpend: 240, lastBooking: "31 Oct 2026", activity: "Active", joined: "Apr 2026", firstSold: "Jun 2026",
    recent: [
      ["WM-48150", "EK 926", "31 Oct", "confirmed", 1890],
      ["WM-48033", "EK 928", "27 Oct", "confirmed", 2120],
    ],
  },
  {
    name: "Bosphorus Tours", city: "Istanbul", country: "Türkiye", tier: "Silver", agents: 5, activeAgents: 3, reservations: 79,
    value: 148900, campaignSpend: 150, lastBooking: "28 Oct 2026", activity: "Active", joined: "May 2026", firstSold: "Jun 2026",
    recent: [
      ["WM-48066", "EK 122", "28 Oct", "confirmed", 1610],
      ["WM-47940", "EK 124", "24 Oct", "confirmed", 2200],
    ],
  },
  {
    name: "Lion City Travel", city: "Singapore", country: "Singapore", tier: "Gold", agents: 9, activeAgents: 6, reservations: 67,
    value: 129800, campaignSpend: 270, lastBooking: "27 Oct 2026", activity: "Active", joined: "May 2026", firstSold: "Jul 2026",
    recent: [
      ["WM-48012", "EK 354", "27 Oct", "confirmed", 2050],
      ["WM-47902", "EK 356", "22 Oct", "confirmed", 1740],
    ],
  },
  {
    name: "Levant Travel Co.", city: "Beirut", country: "Lebanon", tier: "Silver", agents: 4, activeAgents: 0, reservations: 18, value: 31700,
    lastBooking: "12 Aug 2026", activity: "Lapsed", joined: "Mar 2026", firstSold: "Apr 2026",
    recent: [
      ["WM-45120", "EK 958", "12 Aug", "confirmed", 1450],
      ["WM-44871", "EK 956", "3 Aug", "confirmed", 1180],
    ],
  },
  {
    name: "Maple Leaf Getaways", city: "Toronto", country: "Canada", tier: "Silver", agents: 3, activeAgents: 0, reservations: 11, value: 22100,
    lastBooking: "21 Jul 2026", activity: "Lapsed", joined: "Apr 2026", firstSold: "May 2026",
    recent: [["WM-44302", "EK 242", "21 Jul", "confirmed", 2210]],
  },
  {
    name: "Cedar Holidays", city: "Amman", country: "Jordan", tier: "Silver", agents: 2, activeAgents: 0, reservations: 6, value: 14200,
    lastBooking: "2 Jul 2026", activity: "Lapsed", joined: "Apr 2026", firstSold: "May 2026",
    recent: [["WM-43980", "EK 904", "2 Jul", "confirmed", 1620]],
  },
  { name: "Adriatic Holidays", city: "Split", country: "Croatia", tier: "Silver", agents: 3, reservations: 0, value: 0, activity: "Never sold", joined: "Jun 2026" },
  { name: "Alpine Escapes", city: "Zurich", country: "Switzerland", tier: "Gold", agents: 6, reservations: 0, value: 0, activity: "Never sold", joined: "Jun 2026" },
  { name: "Fjord & Co", city: "Bergen", country: "Norway", tier: "Silver", agents: 2, reservations: 0, value: 0, activity: "Never sold", joined: "Aug 2026" },
];

const build = (seed: Seed): Agency => ({
  ...seed,
  id: slug(seed.name),
  lastBooking: seed.lastBooking ?? "Never",
  firstSold: seed.firstSold ?? "Not yet",
  campaignSpend: seed.campaignSpend ?? 0,
  activeAgents: seed.activeAgents ?? 0,
  recent: (seed.recent ?? []).map(([id, flight, date, state, value]) => ({ id, flight, date, state, value })),
});

export const agencies: Agency[] = SEEDS.map(build);

export const findAgency = (id: string) => agencies.find((a) => a.id === id);

export const agencyCountries = ["All countries", ...Array.from(new Set(agencies.map((a) => a.country))).sort()];

export const agencyTier = (a: Agency) => `${a.tier} · ${a.agents} agents`;

export const agencyCommission = (a: Agency) => Math.floor(a.value * COMMISSION_RATE);

const totalValue = agencies.reduce((sum, a) => sum + a.value, 0);

export const shareOfSales = (a: Agency) => Math.round((a.value / totalValue) * 100);

/** 1 for the agency with the highest tracked value. */
export const valueRank = (a: Agency) => [...agencies].sort((x, y) => y.value - x.value).findIndex((x) => x.id === a.id) + 1;

const SERVICES = [
  { name: "Economy Saver", reservations: 64, value: 128400 },
  { name: "Business Saver", reservations: 38, value: 96200 },
  { name: "Economy Flex", reservations: 29, value: 48100 },
  { name: "Chauffeur transfer", reservations: 11, value: 11900 },
];

/** What an agency sells, split across services using the portfolio mix. */
export function agencyServices(a: Agency) {
  if (a.reservations === 0) return [];
  const reservations = allocate(a.reservations, SERVICES.map((s) => s.reservations));
  const value = allocate(a.value, SERVICES.map((s) => s.value));
  return SERVICES.map((s, i) => ({ name: s.name, reservations: reservations[i], value: value[i] }));
}
