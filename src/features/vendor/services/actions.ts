"use server";

import { revalidatePath } from "next/cache";
import { api } from "@/lib/api";
import { run, runData, type ActionData, type ActionResult } from "@/features/vendor/action";
import { toApiType } from "./api";
import type { ServiceValues } from "./data/service-form";

const MESSAGES: Record<string, string> = {
  SERVICE_CODE_IN_USE: "That code is already used by another service.",
  SERVICE_NOT_FOUND: "This service no longer exists.",
  SERVICE_NOT_DELETABLE: "Only draft or paused services can be deleted.",
  INVALID_SERVICE_STATE: "This service is not in a state where that is possible.",
  PARTNER_NOT_FOUND: "Your partner profile is not set up yet.",
  CATEGORY_NOT_OFFERED: "That category is not offered by your company.",
  CSV_INVALID: "The file needs a header row and at most 500 services.",
};

function body(v: ServiceValues) {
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

const done = (r: ActionResult) => {
  if (r.ok) revalidatePath("/vendor/services");
  return r;
};

/** Create (or update when `id` is set) a service; `submit` also sends a new one to review. Returns the id. */
export async function saveService(id: string | null, values: ServiceValues, submit: boolean): Promise<ActionData<string>> {
  const result = await runData(async () => {
    const saved = id
      ? (await api<{ id: string }>(`/supplier/services/${id}`, { method: "PATCH", body: body(values) })).data
      : (await api<{ id: string }>("/supplier/services", { method: "POST", body: body(values) })).data;
    if (submit) await api(`/supplier/services/${saved.id}/submit`, { method: "POST" });
    return saved.id;
  }, MESSAGES);
  if (result.ok) revalidatePath("/vendor/services");
  return result;
}

export const submitService = async (id: string) =>
  done(await run(() => api(`/supplier/services/${id}/submit`, { method: "POST" }), MESSAGES));
export const pauseService = async (id: string) =>
  done(await run(() => api(`/supplier/services/${id}/pause`, { method: "POST" }), MESSAGES));
export const resumeService = async (id: string) =>
  done(await run(() => api(`/supplier/services/${id}/resume`, { method: "POST" }), MESSAGES));
export const deleteService = async (id: string) =>
  done(await run(() => api(`/supplier/services/${id}`, { method: "DELETE" }), MESSAGES));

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

type ApiImport = {
  dryRun: boolean;
  total: number;
  valid: number;
  invalid: number;
  created?: number;
  rows: {
    line: number;
    ok: boolean;
    service?: { name: string; code: string; type: string };
    errors?: { field: string; code: string }[];
  }[];
};

/** Preview (`dryRun`) or commit a CSV import. */
export async function importServices(csv: string, dryRun: boolean): Promise<ActionData<ImportOutcome>> {
  const result = await runData(
    async () => (await api<ApiImport>("/supplier/services/import", { method: "POST", body: { csv, dryRun } })).data,
    MESSAGES,
  );
  if (!result.ok) return result;
  if (!dryRun) revalidatePath("/vendor/services");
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
