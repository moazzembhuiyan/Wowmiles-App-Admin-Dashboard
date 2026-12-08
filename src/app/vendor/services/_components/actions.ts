"use client";

import {
  useCreateSupplierServiceMutation,
  useDeleteSupplierServiceMutation,
  useImportSupplierServicesMutation,
  usePauseSupplierServiceMutation,
  useResumeSupplierServiceMutation,
  useSubmitSupplierServiceMutation,
  useUpdateSupplierServiceMutation,
  type ServiceBody,
} from "@/redux/api/vendor/servicesApi";
import { run, runData, type ActionData } from "../../_shared/action";
import { toApiType } from "./mappers";
import type { ServiceValues } from "./service-form-data";

const MESSAGES: Record<string, string> = {
  SERVICE_CODE_IN_USE: "That code is already used by another service.",
  SERVICE_NOT_FOUND: "This service no longer exists.",
  SERVICE_NOT_DELETABLE: "Only draft or paused services can be deleted.",
  INVALID_SERVICE_STATE: "This service is not in a state where that is possible.",
  PARTNER_NOT_FOUND: "Your partner profile is not set up yet.",
  CATEGORY_NOT_OFFERED: "That category is not offered by your company.",
  CSV_INVALID: "The file needs a header row and at most 500 services.",
};

function body(v: ServiceValues): ServiceBody {
  return {
    name: v.name.trim(),
    code: v.code.trim(),
    type: toApiType(v.type),
    destinations: v.destinations
      .split(/[,|]/)
      .map((d) => d.trim())
      .filter(Boolean),
    terms: v.conditions.trim(),
    availableFrom: v.availableFrom || undefined,
    availableTo: v.availableUntil || undefined,
  };
}

export type ImportRowResult = { line: number; ok: boolean; name: string; code: string; type: string; errors: string[] };
export type ImportOutcome = {
  dryRun: boolean;
  total: number;
  valid: number;
  invalid: number;
  created?: number;
  rows: ImportRowResult[];
};

const FIELD_ERRORS: Record<string, string> = {
  REQUIRED: "is required",
  INVALID: "is not valid",
  TOO_LONG: "is too long",
  BEFORE_AVAILABLE_FROM: "ends before it starts",
  SERVICE_CODE_IN_USE: "is already used by another service",
  DUPLICATE_IN_FILE: "appears twice in this file",
};

/** OLD server actions as RTK Query mutations, with the same names and `ActionResult` contract. */
export function useServiceActions() {
  const [create] = useCreateSupplierServiceMutation();
  const [update] = useUpdateSupplierServiceMutation();
  const [submit] = useSubmitSupplierServiceMutation();
  const [pause] = usePauseSupplierServiceMutation();
  const [resume] = useResumeSupplierServiceMutation();
  const [remove] = useDeleteSupplierServiceMutation();
  const [runImport] = useImportSupplierServicesMutation();

  /** Create (or update when `id` is set) a service; `submit` also sends a new one to review. Returns the id. */
  const saveService = (id: string | null, values: ServiceValues, send: boolean): Promise<ActionData<string>> =>
    runData(async () => {
      const saved = id
        ? (await update({ id, body: body(values) }).unwrap()).data
        : (await create(body(values)).unwrap()).data;
      if (send) await submit(saved.id).unwrap();
      return saved.id;
    }, MESSAGES);

  const submitService = (id: string) => run(() => submit(id).unwrap(), MESSAGES);
  const pauseService = (id: string) => run(() => pause(id).unwrap(), MESSAGES);
  const resumeService = (id: string) => run(() => resume(id).unwrap(), MESSAGES);
  const deleteService = (id: string) => run(() => remove(id).unwrap(), MESSAGES);

  /** Preview (`dryRun`) or commit a CSV import. */
  async function importServices(csv: string, dryRun: boolean): Promise<ActionData<ImportOutcome>> {
    const result = await runData(async () => (await runImport({ csv, dryRun }).unwrap()).data, MESSAGES);
    if (!result.ok) return result;
    const d = result.data;
    return {
      ok: true,
      data: {
        dryRun: d.dryRun,
        total: d.total,
        valid: d.valid,
        invalid: d.invalid,
        created: d.created,
        rows: d.rows.map((r) => ({
          line: r.line,
          ok: r.ok,
          name: r.service?.name ?? "",
          code: r.service?.code ?? "",
          type: r.service?.type ?? "",
          errors: (r.errors ?? []).map((e) => `${e.field} ${FIELD_ERRORS[e.code] ?? e.code}`),
        })),
      },
    };
  }

  return { saveService, submitService, pauseService, resumeService, deleteService, importServices };
}
