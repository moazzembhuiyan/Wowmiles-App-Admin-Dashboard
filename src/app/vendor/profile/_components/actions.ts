"use client";

import {
  useAddMyDocumentMutation,
  useGetMyPartnerQuery,
  useRemoveMyDocumentMutation,
  useUpdateMyPartnerMutation,
} from "@/redux/api/vendor/partnerApi";
import { useUploadSupplierFileMutation } from "@/redux/api/vendor/uploadApi";
import { messageFor, run, type ActionResult } from "../../_shared/action";
import type { CompanyProfile } from "./company";
import type { DestinationStatus } from "./destinations";
import { DOCUMENT_TYPE_CODES } from "./documents";
import { toPatch } from "./mappers";

const MESSAGES: Record<string, string> = {
  DOCUMENT_CHECKED: "Beverly already checked this document. Ask support to replace it.",
  DOCUMENT_URL_INVALID: "That file could not be used. Upload it again.",
  DOCUMENT_NOT_FOUND: "That document no longer exists.",
};

/** OLD profile server actions as RTK Query mutations, with the same `ActionResult` contract. */
export function useProfileActions() {
  const { data: partner } = useGetMyPartnerQuery();
  const [update] = useUpdateMyPartnerMutation();
  const [add] = useAddMyDocumentMutation();
  const [remove] = useRemoveMyDocumentMutation();
  const current = partner?.data;

  const saveCompany = (form: CompanyProfile): Promise<ActionResult> =>
    run(async () => {
      if (!current) throw new Error("Profile not loaded");
      await update(toPatch(form, current)).unwrap();
    }, MESSAGES);

  const setDestinationStatus = (code: string, status: DestinationStatus): Promise<ActionResult> =>
    run(async () => {
      const next = (current?.destinations ?? []).map((d) => ({
        code: d.code,
        name: d.name,
        isHub: d.isHub,
        status: d.code === code ? (status === "Live" ? ("live" as const) : ("paused" as const)) : d.status,
      }));
      await update({ destinations: next }).unwrap();
    }, MESSAGES);

  const addDocument = (input: {
    type: string;
    name: string;
    url: string;
    expiresAt?: string;
    /** The document this one replaces; removed after the new one is stored. */
    replaces?: string;
  }): Promise<ActionResult> =>
    run(async () => {
      await add({
        type: DOCUMENT_TYPE_CODES[input.type] ?? "other",
        name: input.name,
        url: input.url,
        ...(input.expiresAt ? { expiresAt: input.expiresAt } : {}),
      }).unwrap();
      if (input.replaces) await remove(input.replaces).unwrap();
    }, MESSAGES);

  const removeDocument = (id: string): Promise<ActionResult> => run(() => remove(id).unwrap(), MESSAGES);

  return { saveCompany, setDestinationStatus, addDocument, removeDocument };
}

/**
 * Replaces OLD `fetch("/vendor/profile/upload?kind=...")`: `logo` is a public image, `document` a private partner file.
 * Resolves to `{ url }` or `{ error }` like the OLD route handler.
 */
export function useProfileUpload() {
  const [upload] = useUploadSupplierFileMutation();
  return async (file: File, kind: "logo" | "document"): Promise<{ url?: string; error?: string }> => {
    try {
      const res = await upload(kind === "logo" ? { file } : { file, purpose: "partner" }).unwrap();
      return res.data?.url ? { url: res.data.url } : { error: "The upload failed. Try again." };
    } catch (e) {
      return { error: messageFor(e) || "The upload failed. Try again." };
    }
  };
}
