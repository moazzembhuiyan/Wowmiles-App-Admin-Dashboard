"use server";

import { revalidatePath } from "next/cache";
import { api } from "@/lib/api";
import { run, type ActionResult } from "@/features/vendor/action";
import { getPartner, toPatch } from "./api";
import type { CompanyProfile } from "./data/company";
import { DOCUMENT_TYPE_CODES } from "./data/documents";
import type { DestinationStatus } from "./data/destinations";

const MESSAGES: Record<string, string> = {
  DOCUMENT_CHECKED: "Beverly already checked this document. Ask support to replace it.",
  DOCUMENT_URL_INVALID: "That file could not be used. Upload it again.",
  DOCUMENT_NOT_FOUND: "That document no longer exists.",
};

const done = (r: ActionResult) => {
  if (r.ok) revalidatePath("/vendor/profile", "layout");
  return r;
};

export async function saveCompany(form: CompanyProfile): Promise<ActionResult> {
  return done(
    await run(async () => {
      const current = await getPartner();
      await api("/partners/me", { method: "PATCH", body: toPatch(form, current) });
    }, MESSAGES),
  );
}

export async function setDestinationStatus(code: string, status: DestinationStatus): Promise<ActionResult> {
  return done(
    await run(async () => {
      const { destinations = [] } = await getPartner();
      const next = destinations.map((d) => ({
        code: d.code,
        name: d.name,
        isHub: d.isHub,
        status: d.code === code ? (status === "Live" ? "live" : "paused") : d.status,
      }));
      await api("/partners/me", { method: "PATCH", body: { destinations: next } });
    }, MESSAGES),
  );
}

export async function addDocument(input: {
  type: string;
  name: string;
  url: string;
  expiresAt?: string;
  /** The document this one replaces; removed after the new one is stored. */
  replaces?: string;
}): Promise<ActionResult> {
  return done(
    await run(async () => {
      await api("/partners/me/documents", {
        method: "POST",
        body: {
          type: DOCUMENT_TYPE_CODES[input.type] ?? "other",
          name: input.name,
          url: input.url,
          ...(input.expiresAt ? { expiresAt: input.expiresAt } : {}),
        },
      });
      if (input.replaces) await api(`/partners/me/documents/${input.replaces}`, { method: "DELETE" });
    }, MESSAGES),
  );
}

export async function removeDocument(id: string): Promise<ActionResult> {
  return done(await run(() => api(`/partners/me/documents/${id}`, { method: "DELETE" }), MESSAGES));
}
