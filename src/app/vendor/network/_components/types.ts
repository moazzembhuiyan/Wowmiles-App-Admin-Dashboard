export type AgencyActivity = "Active" | "Lapsed" | "Never sold";

export type Agency = {
  /** Backend `agencyKey`, used in the URL. */
  id: string;
  name: string;
  country: string;
  tier: string;
  agents: number;
  reservations: number;
  value: number;
  milesIssued: number;
  lastBooking: string;
  activity: AgencyActivity;
};

export type AgencyReservation = { id: string; title: string; date: string; state: string; value: number };

export type AgencyFull = Agency & {
  rejected: number;
  commission: number;
  agentRows: { id: string; name: string; tier: string; approved: number; miles: number }[];
  byMonth: { month: string; approved: number; value: number; miles: number }[];
  recent: AgencyReservation[];
};

export const eur = (n: number) => `€${n.toLocaleString("en", { maximumFractionDigits: 0 })}`;
export const agencyTier = (a: Agency) => `${a.tier} · ${a.agents} agent${a.agents === 1 ? "" : "s"}`;
