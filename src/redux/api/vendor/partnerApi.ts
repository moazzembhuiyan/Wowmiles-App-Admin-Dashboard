import { baseApi, qs, type ApiResponse } from "../baseApi";

export type ApiDestination = { code: string; name?: string; isHub?: boolean; status?: "live" | "paused" };

/** The supplier's own partner profile (`/partners/me`). */
export type ApiPartner = {
  name: string;
  legalName?: string;
  country?: string;
  about?: string;
  logo?: string;
  bookingUrl?: string;
  supportEmail?: string;
  ratePct?: number;
  status?: string;
  serviceTypeLabel?: string;
  categories?: { name: string }[];
  contact?: { email?: string; phone?: string };
  primaryContact?: { name?: string; email?: string; phone?: string };
  destinations?: ApiDestination[];
};

export type PartnerPatch = {
  tradingName?: string;
  country?: string;
  about?: string;
  bookingUrl?: string;
  supportEmail?: string;
  primaryContact?: { name: string; email: string; phone: string };
  logo?: string;
  destinations?: ApiDestination[];
};

export type ApiDocument = {
  id: string;
  type: string;
  name: string;
  url: string;
  expiresAt: string | null;
  expiryState: "no_expiry" | "valid" | "expiring" | "expired";
  status: "pending" | "checked" | "rejected";
  checkedBy: { name: string } | null;
  createdAt: string;
};

export type NewDocument = { type: string; name: string; url: string; expiresAt?: string };

const vendorPartnerApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getMyPartner: builder.query<ApiResponse<ApiPartner>, void>({
      query: () => "/partners/me",
      providesTags: ["vendors"],
    }),
    updateMyPartner: builder.mutation<ApiResponse<ApiPartner>, PartnerPatch>({
      query: (body) => ({ url: "/partners/me", method: "PATCH", body }),
      invalidatesTags: ["vendors", "dashboard"],
    }),
    getMyDocuments: builder.query<ApiResponse<ApiDocument[]>, void>({
      query: () => `/partners/me/documents${qs({ limit: 100 })}`,
      providesTags: ["vendors"],
    }),
    addMyDocument: builder.mutation<ApiResponse<unknown>, NewDocument>({
      query: (body) => ({ url: "/partners/me/documents", method: "POST", body }),
      invalidatesTags: ["vendors"],
    }),
    removeMyDocument: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({ url: `/partners/me/documents/${id}`, method: "DELETE" }),
      invalidatesTags: ["vendors"],
    }),
  }),
});

export const {
  useGetMyPartnerQuery,
  useUpdateMyPartnerMutation,
  useGetMyDocumentsQuery,
  useAddMyDocumentMutation,
  useRemoveMyDocumentMutation,
} = vendorPartnerApi;
