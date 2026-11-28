import type { PillTone } from "@/components/ui";

export type RequestStatus = "Awaiting you" | "Upcoming" | "Issued" | "Disputed";

/** Terms the provider agreed to for an experience; shared by every request for it. */
type Listing = {
  included: string;
  notIncluded: string;
  cancellation: string;
  miles: number;
  rate: number;
};

export type ProviderRequest = Listing & {
  id: string;
  redeemed: string;
  agent: string;
  agency: string;
  experience: string;
  guests: string[];
  /** Deadline, outcome or dispute reason, depending on status. */
  respondBy: string;
  status: RequestStatus;
  /** Days since the agent redeemed; only meaningful while awaiting. */
  ageDays: number;
  date: string;
  secondChoice?: string;
  pickup: string;
  notes?: string;
};

export const STATUS_TONE: Record<RequestStatus, PillTone> = {
  "Awaiting you": "warning",
  Upcoming: "info",
  Issued: "success",
  Disputed: "error",
};

const LISTINGS: Record<string, Listing> = {
  "Desert safari for two": {
    included: "Transfer, dinner, 4 hours",
    notIncluded: "Alcohol, personal spend",
    cancellation: "48 hours",
    miles: 1200,
    rate: 96,
  },
  "Spa day · half day": {
    included: "Two treatments, lunch, 4 hours",
    notIncluded: "Gratuities",
    cancellation: "24 hours",
    miles: 900,
    rate: 72,
  },
  "Spa day · full day": {
    included: "Four treatments, lunch, pool access",
    notIncluded: "Gratuities, retail",
    cancellation: "24 hours",
    miles: 1500,
    rate: 120,
  },
  "Private dhow dinner": {
    included: "Boat hire, four-course dinner, 3 hours",
    notIncluded: "Drinks package",
    cancellation: "72 hours",
    miles: 2600,
    rate: 240,
  },
};

type Seed = [
  id: string,
  redeemed: string,
  agent: string,
  agency: string,
  experience: keyof typeof LISTINGS,
  guestCount: number,
  respondBy: string,
  status: RequestStatus,
  ageDays: number,
  date: string,
];

const SEEDS: Seed[] = [
  ["RQ-20418", "9 Nov", "Dana Faraj", "Gulf Horizon Travel", "Desert safari for two", 2, "Tomorrow, 18:00", "Awaiting you", 2, "14 Nov 2026"],
  ["RQ-20410", "9 Nov", "Omar Haddad", "Pearl Voyages", "Spa day · half day", 1, "Tomorrow, 09:00", "Awaiting you", 2, "11 Nov 2026"],
  ["RQ-20388", "8 Nov", "Inès Moreau", "Nordic Voyages", "Private dhow dinner", 4, "12 Nov, 12:00", "Awaiting you", 3, "15 Nov 2026"],
  ["RQ-20381", "8 Nov", "Hana Saleh", "Levant Travel", "Spa day · full day", 2, "12 Nov, 17:00", "Awaiting you", 3, "16 Nov 2026"],
  ["RQ-20377", "8 Nov", "Tariq Aziz", "Gulf Horizon Travel", "Desert safari for two", 2, "13 Nov, 10:00", "Awaiting you", 3, "18 Nov 2026"],
  ["RQ-20362", "7 Nov", "Mira Khalil", "Pearl Voyages", "Private dhow dinner", 3, "13 Nov, 14:00", "Awaiting you", 4, "20 Nov 2026"],
  ["RQ-20341", "6 Nov", "Prosenjit Banik", "Beverly Travel", "Desert safari for two", 2, "Confirmed", "Upcoming", 0, "12 Nov 2026"],
  ["RQ-20298", "2 Nov", "Layla Mansour", "Beverly Travel", "Spa day · full day", 2, "Confirmed", "Upcoming", 0, "13 Nov 2026"],
  ["RQ-20291", "2 Nov", "Sami Darwish", "Levant Travel", "Spa day · half day", 1, "Confirmed", "Upcoming", 0, "12 Nov 2026"],
  ["RQ-20274", "1 Nov", "Rania Aoun", "Nordic Voyages", "Private dhow dinner", 2, "Confirmed", "Upcoming", 0, "14 Nov 2026"],
  ["RQ-20269", "1 Nov", "Yusuf Rahman", "Gulf Horizon Travel", "Desert safari for two", 2, "Confirmed", "Upcoming", 0, "15 Nov 2026"],
  ["RQ-20255", "31 Oct", "Nadia Sleiman", "Pearl Voyages", "Spa day · half day", 2, "Confirmed", "Upcoming", 0, "16 Nov 2026"],
  ["RQ-20244", "28 Oct", "Karim Nader", "Levant Travel", "Private dhow dinner", 6, "Guest did not arrive", "Disputed", 0, "5 Nov 2026"],
  ["RQ-20203", "24 Oct", "Dana Faraj", "Gulf Horizon Travel", "Desert safari for two", 2, "Attended", "Issued", 0, "2 Nov 2026"],
  ["RQ-20187", "22 Oct", "Omar Haddad", "Pearl Voyages", "Spa day · full day", 2, "Attended", "Issued", 0, "1 Nov 2026"],
  ["RQ-20172", "20 Oct", "Inès Moreau", "Nordic Voyages", "Desert safari for two", 3, "Attended", "Issued", 0, "30 Oct 2026"],
  ["RQ-20150", "18 Oct", "Tariq Aziz", "Gulf Horizon Travel", "Spa day · half day", 1, "Attended", "Issued", 0, "28 Oct 2026"],
  ["RQ-20136", "15 Oct", "Hana Saleh", "Levant Travel", "Private dhow dinner", 2, "Attended", "Issued", 0, "26 Oct 2026"],
  ["RQ-20109", "12 Oct", "Mira Khalil", "Pearl Voyages", "Desert safari for two", 2, "Attended", "Issued", 0, "22 Oct 2026"],
];

function toRequest([id, redeemed, agent, agency, experience, guestCount, respondBy, status, ageDays, date]: Seed): ProviderRequest {
  const lead = agent.split(" ")[0];
  const surname = agent.split(" ").slice(1).join(" ");
  const companions = ["Samir", "Noor", "Leen", "Fadi", "Maya", "Zaid"];
  return {
    ...LISTINGS[experience],
    id,
    redeemed: `Redeemed ${redeemed}`,
    agent,
    agency,
    experience,
    guests: [agent, ...companions.slice(0, guestCount - 1).map((name) => `${name} ${surname}`)],
    respondBy,
    status,
    ageDays,
    date,
    secondChoice: status === "Awaiting you" ? "Any day the following week" : undefined,
    pickup: `Hotel in ${lead.length % 2 ? "Dubai Marina" : "Downtown Dubai"}`,
    notes: id === "RQ-20418" ? "One guest is vegetarian" : undefined,
  };
}

export const requests: ProviderRequest[] = SEEDS.map(toRequest);

export function getRequest(id: string) {
  return requests.find((r) => r.id === id);
}

export function firstName(request: ProviderRequest) {
  return request.agent.split(" ")[0];
}

export function formatEuro(amount: number) {
  return `€${amount.toLocaleString("en", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function guestsLabel(count: number) {
  return `${count} ${count === 1 ? "guest" : "guests"}`;
}
