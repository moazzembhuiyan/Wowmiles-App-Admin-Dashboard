import { ApiError, api } from "@/lib/api";
import { shortDate } from "@/features/vendor/action";
import type { Service, ServiceStatus, ServiceType } from "./data/services";

type ApiService = {
  id: string;
  name: string;
  code: string;
  type: "flight" | "add_on" | "contract";
  destinations: string[];
  terms: string;
  availableFrom: string | null;
  availableTo: string | null;
  status: "draft" | "pending" | "live" | "paused";
  ratePct?: number | null;
  reviewNote?: string;
  updatedAt: string;
};

const TYPE: Record<ApiService["type"], ServiceType> = { flight: "Flight", add_on: "Add-on", contract: "Contract" };
export const toApiType = (t: ServiceType): ApiService["type"] =>
  (Object.keys(TYPE) as ApiService["type"][]).find((k) => TYPE[k] === t) ?? "flight";
const STATUS: Record<ApiService["status"], ServiceStatus> = {
  draft: "Draft",
  pending: "Pending review",
  live: "Live",
  paused: "Paused",
};
const day = (iso: string | null) => (iso ? iso.slice(0, 10) : "");

export function toService(s: ApiService): Service {
  return {
    id: s.id,
    name: s.name,
    code: s.code,
    type: TYPE[s.type] ?? "Flight",
    destinations: s.destinations.join(", "),
    rate: s.ratePct ?? null,
    status: STATUS[s.status] ?? "Draft",
    conditions: s.terms,
    reviewNote: s.reviewNote ?? "",
    availableFrom: day(s.availableFrom),
    availableUntil: day(s.availableTo),
    lastEdited: shortDate(s.updatedAt),
  };
}

export async function listServices(): Promise<Service[]> {
  const { data } = await api<ApiService[]>("/supplier/services", { query: { limit: 100 } });
  return data.map(toService);
}

export async function getService(id: string): Promise<Service | null> {
  try {
    const { data } = await api<ApiService>(`/supplier/services/${id}`);
    return toService(data);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}
