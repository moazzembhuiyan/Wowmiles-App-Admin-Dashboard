export type EventStatus = "Live" | "Scheduled" | "Over limit" | "Closed" | "Cancelled";

export type EventRow = {
  id: string;
  name: string;
  venue: string;
  sponsor: string;
  dates: string;
  budget: number;
  awarded: number;
  status: EventStatus;
};

export const events: EventRow[] = [
  { id: "wtm-london", name: "World Travel Market London", venue: "ExCeL London · trade fair", sponsor: "Emirates", dates: "4–6 Nov", budget: 2000, awarded: 780, status: "Live" },
  { id: "msc-workshop", name: "MSC product workshop", venue: "Radisson Blu Dhaka", sponsor: "MSC Cruises", dates: "2 Dec", budget: 1400, awarded: 0, status: "Scheduled" },
  { id: "emirates-briefing", name: "Emirates cabin briefing", venue: "Online webinar", sponsor: "Emirates", dates: "9 Dec", budget: 1000, awarded: 0, status: "Scheduled" },
  { id: "atm-dubai", name: "Arabian Travel Market", venue: "Dubai World Trade Centre", sponsor: "Beverly Group", dates: "18 Nov", budget: 2000, awarded: 0, status: "Over limit" },
  { id: "anantara-roadshow", name: "Anantara Maldives roadshow", venue: "Completed", sponsor: "Anantara", dates: "12 Oct", budget: 800, awarded: 800, status: "Closed" },
  { id: "ciaopass-launch", name: "CiaoPass partner launch", venue: "Rome Cavalieri", sponsor: "CiaoPass", dates: "20 Jan", budget: 900, awarded: 0, status: "Scheduled" },
  { id: "sixt-fleet-day", name: "Sixt fleet open day", venue: "Sixt HQ, Munich", sponsor: "Sixt Rent a Car", dates: "14 Jan", budget: 600, awarded: 0, status: "Scheduled" },
  { id: "itb-berlin", name: "ITB Berlin", venue: "Messe Berlin · trade fair", sponsor: "Emirates", dates: "3–5 Mar", budget: 2500, awarded: 0, status: "Scheduled" },
  { id: "msc-webinar", name: "MSC winter webinar", venue: "Online webinar", sponsor: "MSC Cruises", dates: "28 Sep", budget: 500, awarded: 500, status: "Closed" },
  { id: "beverly-summit", name: "Beverly agent summit", venue: "Hilton Dhaka", sponsor: "Beverly Group", dates: "5 Oct", budget: 1200, awarded: 1200, status: "Closed" },
  { id: "anantara-fam", name: "Anantara familiarisation trip", venue: "Anantara Dhigu", sponsor: "Anantara", dates: "30 Aug", budget: 1600, awarded: 1100, status: "Cancelled" },
  { id: "ciaopass-webinar", name: "CiaoPass city pass webinar", venue: "Online webinar", sponsor: "CiaoPass", dates: "11 Aug", budget: 400, awarded: 400, status: "Closed" },
];

export const eventKpis = [
  { label: "Live campaigns", value: "3", sub: "WTM London is running now", tone: "ink" },
  { label: "Budget committed", value: "€6,400", sub: "across all sponsors", tone: "ink" },
  { label: "Awarded this week", value: "48,200", sub: "miles · €4,820", tone: "ink" },
  { label: "Sponsor balances overdue", value: "−€9,640", sub: "2 sponsors", tone: "error" },
] as const;

export type Attendee = {
  id: string;
  name: string;
  tier: string;
  agency: string;
  checkedIn: string;
  miles: number | null;
};

export const attendees: Attendee[] = [
  { id: "a1", name: "Prosenjit Banik", tier: "Gold", agency: "Beverly Travel Ltd.", checkedIn: "09:42", miles: 200 },
  { id: "a2", name: "Mariam Al Fahim", tier: "Platinum", agency: "Gulf Horizon Travel", checkedIn: "09:55", miles: 300 },
  { id: "a3", name: "Thomas Keller", tier: "Gold", agency: "Alpine Reisen GmbH", checkedIn: "10:18", miles: 200 },
  { id: "a4", name: "Sofia Marchetti", tier: "Silver", agency: "Marchetti Viaggi", checkedIn: "10:40", miles: null },
  { id: "a5", name: "Daniel Okafor", tier: "Gold", agency: "Lagos Travel Partners", checkedIn: "11:02", miles: null },
  { id: "a6", name: "Leila Haddad", tier: "Platinum", agency: "Gulf Horizon Travel", checkedIn: "11:15", miles: null },
  { id: "a7", name: "Rafiq Ahmed", tier: "Silver", agency: "Skyline Tours Dhaka", checkedIn: "11:31", miles: null },
  { id: "a8", name: "Ingrid Nordmann", tier: "Gold", agency: "Nordic Voyages AS", checkedIn: "11:48", miles: null },
];
