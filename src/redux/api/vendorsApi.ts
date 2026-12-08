import { baseApi, qs, type ApiResponse } from "./baseApi";

export type ApiPartnerStatus = "draft" | "active" | "hidden";

export type ApiPartner = {
  id?: string;
  _id?: string;
  supplier?: string;
  name: string;
  serviceType?: string;
  serviceTypeLabel?: string;
  categories?: { name: string }[];
  earnPer1000Eur: number;
  pendingEarnPer1000Eur?: number | null;
  ratePct?: number;
  status: ApiPartnerStatus;
  legalName?: string;
  registrationNumber?: string;
  country?: string;
  contact?: { website?: string };
  bookingUrl?: string;
  contractStartsAt?: string | null;
  createdAt?: string;
};

/** `meta.summary` of `GET /admin/partners`. */
export type PartnerSummary = {
  active: number;
  underReview: number;
  suspended: number;
  pendingRates: number;
  averageRatePct: number;
};

export type ApiPartnerDocument = {
  id: string;
  type: string;
  name: string;
  url: string;
  status: "pending" | "checked" | "rejected";
  expiryState: string;
  expiresAt: string | null;
  checkNote?: string;
};

export type ApiPartnerTerms = {
  version: number;
  ratePct?: number;
  earnPer1000Eur: number;
  effectiveFrom: string;
  status: string;
};

export type ApiSupplierCampaign = { title: string; status: string; multiplier: number; endsAt: string };

export type ApiSupplierCategoryGroup = { group: string; categories: { id: string; name: string }[] };

export type PartnerListParams = { page: number; limit: number; searchTerm?: string; status?: ApiPartnerStatus };

export type NewPartnerBody = {
  supplier: string;
  name: string;
  serviceType: string;
  categories: string[];
  earnPer1000Eur: number;
  bookingUrl?: string;
  status: "active";
};

const vendorsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAdminPartners: builder.query<ApiResponse<ApiPartner[]>, PartnerListParams>({
      query: (params) => `/admin/partners${qs(params)}`,
      providesTags: ["vendors"],
    }),
    /** Active partners for sponsor and partner pickers. */
    getVendorPartnerOptions: builder.query<ApiResponse<ApiPartner[]>, void>({
      query: () => `/admin/partners${qs({ status: "active", limit: 100, sort: "name" })}`,
      providesTags: ["vendors"],
    }),
    getAdminPartner: builder.query<ApiResponse<ApiPartner>, string>({
      query: (id) => `/admin/partners/${encodeURIComponent(id)}`,
      providesTags: ["vendors"],
    }),
    getPartnerDocuments: builder.query<ApiResponse<ApiPartnerDocument[]>, string>({
      query: (id) => `/admin/partners/${encodeURIComponent(id)}/documents`,
      providesTags: ["vendors"],
    }),
    getPartnerTerms: builder.query<ApiResponse<ApiPartnerTerms[]>, string>({
      query: (id) => `/admin/partners/${encodeURIComponent(id)}/terms${qs({ limit: 5 })}`,
      providesTags: ["vendors"],
    }),
    getSupplierCampaigns: builder.query<ApiResponse<ApiSupplierCampaign[]>, string>({
      query: (supplier) => `/admin/campaigns${qs({ supplier, limit: 5 })}`,
      providesTags: ["campaigns"],
    }),
    getSupplierCategories: builder.query<ApiResponse<ApiSupplierCategoryGroup[]>, void>({
      query: () => "/supplier-categories",
      providesTags: ["vendors"],
    }),
    setPartnerStatus: builder.mutation<ApiResponse<unknown>, { id: string; status: "active" | "hidden" }>({
      query: ({ id, status }) => ({ url: `/admin/partners/${encodeURIComponent(id)}`, method: "PATCH", body: { status } }),
      invalidatesTags: ["vendors", "dashboard"],
    }),
    checkPartnerDocument: builder.mutation<
      ApiResponse<unknown>,
      { partnerId: string; docId: string; status: "checked" | "rejected"; note?: string }
    >({
      query: ({ partnerId, docId, status, note }) => ({
        url: `/admin/partners/${encodeURIComponent(partnerId)}/documents/${encodeURIComponent(docId)}/check`,
        method: "POST",
        body: { status, ...(note ? { note } : {}) },
      }),
      invalidatesTags: ["vendors"],
    }),
    /** Changes the commission rate through a dated rate version (administrator only). */
    partnerRateOverride: builder.mutation<
      ApiResponse<unknown>,
      { id: string; earnPer1000Eur: number; effectiveFrom: string; reason: string; idempotencyKey: string }
    >({
      query: ({ id, idempotencyKey, ...body }) => ({
        url: `/admin/partners/${encodeURIComponent(id)}/rate-override`,
        method: "POST",
        body,
        headers: { "Idempotency-Key": idempotencyKey },
      }),
      invalidatesTags: ["vendors"],
    }),
    createPartner: builder.mutation<ApiResponse<{ id?: string; _id?: string }>, NewPartnerBody>({
      query: (body) => ({ url: "/admin/partners", method: "POST", body }),
      invalidatesTags: ["vendors"],
    }),
  }),
});

export const {
  useGetAdminPartnersQuery,
  useGetVendorPartnerOptionsQuery,
  useGetAdminPartnerQuery,
  useGetPartnerDocumentsQuery,
  useGetPartnerTermsQuery,
  useGetSupplierCampaignsQuery,
  useGetSupplierCategoriesQuery,
  useSetPartnerStatusMutation,
  useCheckPartnerDocumentMutation,
  usePartnerRateOverrideMutation,
  useCreatePartnerMutation,
} = vendorsApi;

/** Picker option for `useGetVendorPartnerOptionsQuery` (same shape as OLD `features/admin/vendors/options.ts`). */
export type PartnerOption = { id: string; name: string; supplierId?: string };

export const toPartnerOptions = (partners: ApiPartner[] = []): PartnerOption[] =>
  partners.map((p) => ({ id: p.id ?? p._id ?? "", name: p.name, supplierId: p.supplier })).filter((p) => p.id && p.name);
