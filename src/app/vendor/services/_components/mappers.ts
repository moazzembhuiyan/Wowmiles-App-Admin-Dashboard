import type { ApiService } from "@/redux/api/vendor/servicesApi";
import { shortDate } from "../../_shared/action";
import type { Service, ServiceStatus, ServiceType } from "./services";

/** OLD `features/vendor/services/api.ts` mapping, applied to the RTK Query data. */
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
