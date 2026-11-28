export type EventInfo = {
  id: string;
  name: string;
  venue: string;
  runs: string;
  endsOn: string;
  budget: number;
  budgetLeft: number;
  checkedIn: number;
  milesAwarded: number;
  staff: number;
};

export type Agent = {
  code: string;
  name: string;
  agency: string;
  city: string;
  tier: string;
  since: string;
};

export type Award = { name: string; agency: string; time: string; miles: number };

export const events: EventInfo[] = [
  { id: "wtm-london-2026", name: "WTM London 2026", venue: "Emirates stand", runs: "4–6 Nov", endsOn: "6 Nov 2026", budget: 3000, budgetLeft: 1840, checkedIn: 46, milesAwarded: 9200, staff: 3 },
];

export const getEvent = (id: string) => events.find((e) => e.id === id);

export const presets = [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000];

/** Agents the demo scanner can recognise. Codes are typed by hand in the prototype. */
export const agents: Agent[] = [
  { code: "WM-DANA-4821", name: "Dana Faraj", agency: "Gulf Horizon Travel", city: "Dubai", tier: "Gold", since: "Mar 2026" },
  { code: "WM-OMAR-1907", name: "Omar Haddad", agency: "Pearl Voyages", city: "Doha", tier: "Silver", since: "Jan 2026" },
  { code: "WM-LAYLA-7730", name: "Layla Hamdan", agency: "Dune Travel", city: "Abu Dhabi", tier: "Silver", since: "Apr 2026" },
];

export const recentAwards: Award[] = [
  { name: "Omar Haddad", agency: "Pearl Voyages", time: "14:19", miles: 200 },
  { name: "Inès Moreau", agency: "Nordic Voyages AS", time: "14:11", miles: 300 },
  { name: "Yara Nasr", agency: "Atlas Tours", time: "14:08", miles: 200 },
];

/** Result of a lookup that cannot lead to an award. */
export type ScanProblem = {
  state: "Already awarded" | "Budget exhausted" | "Not authorised" | "Code not recognised";
  message: string;
};

/** Demo code for an agent who is not registered for the event, so the lookup is refused. */
export const UNAUTHORISED_CODE = "WM-GUEST-0000";

export const findAgent = (code: string) => agents.find((a) => a.code === code.trim().toUpperCase());

export const clockTime = (date = new Date()) =>
  date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
