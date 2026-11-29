import { api } from "@/lib/api";

export type Tier = { key: string; name: string; minPoints: number; maxPoints: number | null; rankOrder: number };

export type Booking = {
  pendingDays: number;
  supplierResponseDays: number;
  reminderEveryDays: number;
  maxReminders: number;
  appealDecisionDays?: number;
  minValueEurMinor: number;
  registrationWindowDays: number;
  duplicateWindowDays: number;
  defaultEarnPer1000Eur: number;
};

export type ProgramConfig = {
  id: string;
  version: number;
  milesPerEur: number;
  statusPointsPerMile: number;
  tiers: Tier[];
  booking: Booking;
  redemption: Record<string, unknown>;
};

/** Rule values the backend applies when a stored version predates the field. */
const BOOKING_DEFAULTS = { minValueEurMinor: 5000, registrationWindowDays: 30, duplicateWindowDays: 90, defaultEarnPer1000Eur: 50 };

type ConfigDoc = Omit<ProgramConfig, "id" | "booking"> & { _id: string; booking: Partial<Booking> & Omit<Booking, "minValueEurMinor" | "registrationWindowDays" | "duplicateWindowDays" | "defaultEarnPer1000Eur"> };

/** `GET /admin/program-config?status=active`, the version every booking and tier calculation uses. */
export async function getActiveConfig(): Promise<ProgramConfig> {
  const { data } = await api<ConfigDoc[]>("/admin/program-config", { query: { status: "active" } });
  const doc = data[0];
  if (!doc) throw new Error("No active programme configuration.");
  return {
    id: doc._id,
    version: doc.version,
    milesPerEur: doc.milesPerEur,
    statusPointsPerMile: doc.statusPointsPerMile,
    tiers: [...doc.tiers].sort((a, b) => a.rankOrder - b.rankOrder),
    booking: { ...BOOKING_DEFAULTS, ...doc.booking },
    redemption: doc.redemption,
  };
}

export type MeProfile = { id: string; name: string; email: string | null; role: string; adminRole?: string };

/** `GET /auth/me`, the signed-in account. */
export async function getMe(): Promise<MeProfile> {
  return (await api<MeProfile>("/auth/me")).data;
}
