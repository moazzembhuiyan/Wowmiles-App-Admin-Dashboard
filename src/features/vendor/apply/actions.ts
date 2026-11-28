"use server";

import { cookies } from "next/headers";
import { ApiError } from "@/lib/api";
import { APPLY_COOKIE, applyFetch, listCategories } from "./backend";
import { phoneDigits } from "./data/validation";
import { COUNTRY_CODES, type ApplicationDraft } from "./data/application";

export type ApplyResult = { ok: true } | { ok: false; error: string };

const MESSAGES: Record<string, string> = {
  APPLICATION_DOCUMENT_MISSING: "Upload both the trade licence and the bank letter.",
  CATEGORY_NOT_FOUND: "That category is not available. Pick another one.",
};

function fail(e: unknown): ApplyResult {
  if (e instanceof ApiError) return { ok: false, error: MESSAGES[e.code] ?? e.message };
  throw e;
}

/** Step 1: create the (unverified) partner account. The signup token only lives in an httpOnly cookie. */
export async function startApplication(input: {
  contactName: string;
  contactEmail: string;
  contactPhone?: string;
  password: string;
}): Promise<ApplyResult> {
  try {
    const data = await applyFetch("/auth/signup-with-email", {
      method: "POST",
      body: {
        name: input.contactName,
        email: input.contactEmail,
        password: input.password,
        ...(phoneDigits(input.contactPhone ?? "") ? { phone: phoneDigits(input.contactPhone ?? "") } : {}),
        role: "supplier",
        isLegalTermsAccepted: true,
      },
    });
    (await cookies()).set(APPLY_COOKIE, data.otpToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60,
    });
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

/** Step 2: send the application. The documents were uploaded as they were picked; only their urls are sent. */
export async function submitApplication(draft: ApplicationDraft): Promise<ApplyResult> {
  const token = (await cookies()).get(APPLY_COOKIE)?.value;
  if (!token) return { ok: false, error: "Your application session ended. Go back to step 1 and continue again." };
  if (!draft.tradeLicence || !draft.bankLetter) return { ok: false, error: "Upload both documents." };
  try {
    const category = (await listCategories()).find((c) => c.name === draft.category);
    if (!category) return { ok: false, error: MESSAGES.CATEGORY_NOT_FOUND };
    await applyFetch("/kyc", {
      method: "POST",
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
          ...(phoneDigits(draft.contactPhone) ? { contactPhone: phoneDigits(draft.contactPhone) } : {}),
          categories: [category.id],
          registrationNumber: draft.registrationNumber,
          documents: [
            { type: "trade_licence", url: draft.tradeLicence.url, name: draft.tradeLicence.name },
            { type: "bank_letter", url: draft.bankLetter.url, name: draft.bankLetter.name },
          ],
        },
      },
    });
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

/** Step 3: confirm the email with the 6-digit code so the new account can sign in. */
export async function verifyApplicationEmail(otp: string): Promise<ApplyResult> {
  const jar = await cookies();
  const token = jar.get(APPLY_COOKIE)?.value;
  if (!token) return { ok: false, error: "Your application session ended. Apply again to get a new code." };
  try {
    await applyFetch("/otp/verify?type=signup", { method: "POST", token, body: { otp } });
    jar.delete(APPLY_COOKIE);
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

/** Sends a fresh code to the account email. The backend allows 5 per minute. */
export async function resendApplicationCode(email: string): Promise<ApplyResult> {
  const token = (await cookies()).get(APPLY_COOKIE)?.value;
  if (!token) return { ok: false, error: "Your application session ended." };
  try {
    await applyFetch("/otp/send-otp-in-email", { method: "POST", token, body: { email } });
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}
