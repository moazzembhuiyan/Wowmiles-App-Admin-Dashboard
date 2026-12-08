import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import { API_BASE, baseApi, type ApiResponse } from "../baseApi";

/**
 * Public partner application (`/apply`). The applicant is signed out: these calls carry no session,
 * only the signup token from step 1. They use their own fetch instead of the base query so a 401
 * (e.g. an expired signup token) never triggers the session refresh / logout redirect.
 */
type Result<T> = { data: T } | { error: FetchBaseQueryError };

async function applyFetch<T>(
  path: string,
  init: { method?: string; body?: unknown; form?: FormData; token?: string } = {},
): Promise<Result<ApiResponse<T>>> {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      method: init.method ?? "GET",
      cache: "no-store",
      headers: {
        ...(init.body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...(init.token ? { Authorization: `Bearer ${init.token}` } : {}),
      },
      body: init.form ?? (init.body !== undefined ? JSON.stringify(init.body) : undefined),
    });
    const json = (await res.json().catch(() => null)) as ApiResponse<T> | null;
    if (!res.ok || !json?.success) return { error: { status: res.status, data: json } };
    return { data: json };
  } catch (e) {
    return { error: { status: "FETCH_ERROR", error: String(e) } };
  }
}

export type SignupInput = { name: string; email: string; password: string; phone?: string };

export type KycBody = {
  agencyName: string;
  verification: { method: "business_licence"; documentNumber: string; documentUrl: string };
  application: {
    legalName: string;
    tradingName: string;
    country: string;
    contactName: string;
    contactEmail: string;
    contactPhone?: string;
    categories: string[];
    registrationNumber: string;
    documents: { type: "trade_licence" | "bank_letter"; url: string; name: string }[];
  };
};

const applyApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /** Active supplier categories, for the dropdown on step 2. */
    getApplyCategories: builder.query<ApiResponse<{ id?: string; _id?: string; name: string }[]>, void>({
      queryFn: () => applyFetch("/supplier-categories"),
    }),
    /** Step 1: create the (unverified) supplier account; returns the signup token as `otpToken`. */
    startApplication: builder.mutation<ApiResponse<{ otpToken: string }>, SignupInput>({
      queryFn: ({ phone, ...input }) =>
        applyFetch("/auth/signup-with-email", {
          method: "POST",
          body: { ...input, ...(phone ? { phone } : {}), role: "supplier", isLegalTermsAccepted: true },
        }),
    }),
    /** One private KYC document, uploaded as soon as it is picked. */
    uploadApplyFile: builder.mutation<ApiResponse<{ url: string }>, { file: File; token: string }>({
      queryFn: ({ file, token }) => {
        const form = new FormData();
        form.set("file", file);
        return applyFetch("/upload?visibility=private&purpose=kyc", { method: "POST", form, token });
      },
    }),
    /** Step 2: send the application with the urls of the uploaded documents. */
    submitApplication: builder.mutation<ApiResponse<unknown>, { token: string; body: KycBody }>({
      queryFn: ({ token, body }) => applyFetch("/kyc", { method: "POST", token, body }),
    }),
    /** Step 3: confirm the email with the 6-digit code. */
    verifyApplicationEmail: builder.mutation<ApiResponse<unknown>, { token: string; otp: string }>({
      queryFn: ({ token, otp }) => applyFetch("/otp/verify?type=signup", { method: "POST", token, body: { otp } }),
    }),
    /** Sends a fresh code to the account email. The backend allows 5 per minute. */
    resendApplicationCode: builder.mutation<ApiResponse<unknown>, { token: string; email: string }>({
      queryFn: ({ token, email }) => applyFetch("/otp/send-otp-in-email", { method: "POST", token, body: { email } }),
    }),
  }),
});

export const {
  useGetApplyCategoriesQuery,
  useStartApplicationMutation,
  useUploadApplyFileMutation,
  useSubmitApplicationMutation,
  useVerifyApplicationEmailMutation,
  useResendApplicationCodeMutation,
} = applyApi;
