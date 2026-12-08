"use client";

import {
  useGetApplyCategoriesQuery,
  useResendApplicationCodeMutation,
  useStartApplicationMutation,
  useSubmitApplicationMutation,
  useUploadApplyFileMutation,
  useVerifyApplicationEmailMutation,
} from "@/redux/api/vendor/applyApi";
import { parseApiError } from "@/utils/customMessage";
import { COUNTRY_CODES, type ApplicationDraft } from "./application";
import { clearApplyToken, readApplyToken, saveApplyToken } from "./apply-token";
import { phoneDigits } from "./validation";

/** Port of the OLD `features/vendor/apply/actions.ts` server actions, as RTK Query mutations. */
export type ApplyResult = { ok: true } | { ok: false; error: string };

const MESSAGES: Record<string, string> = {
  APPLICATION_DOCUMENT_MISSING: "Upload both the trade licence and the bank letter.",
  CATEGORY_NOT_FOUND: "That category is not available. Pick another one.",
};

function fail(e: unknown): ApplyResult {
  const { code, message } = parseApiError(e, "Request failed");
  return { ok: false, error: MESSAGES[code] ?? message };
}

const categoryId = (c: { id?: string; _id?: string }) => (c.id ?? c._id) as string;

export function useApplyActions() {
  const categories = useGetApplyCategoriesQuery();
  const [signup] = useStartApplicationMutation();
  const [submitKyc] = useSubmitApplicationMutation();
  const [verify] = useVerifyApplicationEmailMutation();
  const [resend] = useResendApplicationCodeMutation();

  /** Step 1: create the (unverified) partner account and keep the signup token for the next steps. */
  async function startApplication(input: {
    contactName: string;
    contactEmail: string;
    contactPhone?: string;
    password: string;
  }): Promise<ApplyResult> {
    try {
      const phone = phoneDigits(input.contactPhone ?? "");
      const res = await signup({
        name: input.contactName,
        email: input.contactEmail,
        password: input.password,
        ...(phone ? { phone } : {}),
      }).unwrap();
      saveApplyToken(res.data.otpToken);
      return { ok: true };
    } catch (e) {
      return fail(e);
    }
  }

  /** Step 2: send the application. The documents were uploaded as they were picked; only their urls are sent. */
  async function submitApplication(draft: ApplicationDraft): Promise<ApplyResult> {
    const token = readApplyToken();
    if (!token) return { ok: false, error: "Your application session ended. Go back to step 1 and continue again." };
    if (!draft.tradeLicence || !draft.bankLetter) return { ok: false, error: "Upload both documents." };
    try {
      const rows = categories.data?.data ?? (await categories.refetch().unwrap()).data;
      const category = rows.find((c) => c.name === draft.category);
      if (!category) return { ok: false, error: MESSAGES.CATEGORY_NOT_FOUND };
      const phone = phoneDigits(draft.contactPhone);
      await submitKyc({
        token,
        body: {
          agencyName: draft.tradingName,
          verification: {
            method: "business_licence",
            documentNumber: draft.registrationNumber,
            documentUrl: draft.tradeLicence.url,
          },
          application: {
            legalName: draft.legalName,
            tradingName: draft.tradingName,
            country: COUNTRY_CODES[draft.country] ?? draft.country,
            contactName: draft.contactName,
            contactEmail: draft.contactEmail,
            ...(phone ? { contactPhone: phone } : {}),
            categories: [categoryId(category)],
            registrationNumber: draft.registrationNumber,
            documents: [
              { type: "trade_licence", url: draft.tradeLicence.url, name: draft.tradeLicence.name },
              { type: "bank_letter", url: draft.bankLetter.url, name: draft.bankLetter.name },
            ],
          },
        },
      }).unwrap();
      return { ok: true };
    } catch (e) {
      return fail(e);
    }
  }

  /** Step 3: confirm the email with the 6-digit code so the new account can sign in. */
  async function verifyApplicationEmail(otp: string): Promise<ApplyResult> {
    const token = readApplyToken();
    if (!token) return { ok: false, error: "Your application session ended. Apply again to get a new code." };
    try {
      await verify({ token, otp }).unwrap();
      clearApplyToken();
      return { ok: true };
    } catch (e) {
      return fail(e);
    }
  }

  /** Sends a fresh code to the account email. The backend allows 5 per minute. */
  async function resendApplicationCode(email: string): Promise<ApplyResult> {
    const token = readApplyToken();
    if (!token) return { ok: false, error: "Your application session ended." };
    try {
      await resend({ token, email }).unwrap();
      return { ok: true };
    } catch (e) {
      return fail(e);
    }
  }

  return { categories, startApplication, submitApplication, verifyApplicationEmail, resendApplicationCode };
}

/** Uploads one KYC PDF with the signup token; returns the stored url or a readable error. */
export function useApplyUpload() {
  const [upload] = useUploadApplyFileMutation();
  return async (file: File): Promise<{ url: string } | { error: string }> => {
    const token = readApplyToken();
    if (!token) return { error: "Go back to step 1 and continue again." };
    try {
      const res = await upload({ file, token }).unwrap();
      return res.data?.url ? { url: res.data.url } : { error: "The upload failed. Try again." };
    } catch (e) {
      return { error: parseApiError(e, "The upload failed. Try again.").message };
    }
  };
}
