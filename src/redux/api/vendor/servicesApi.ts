import { baseApi, qs, type ApiResponse } from "../baseApi";

export type ApiServiceType = "flight" | "add_on" | "contract";
export type ApiServiceStatus = "draft" | "pending" | "live" | "paused";

export type ApiService = {
  id: string;
  name: string;
  code: string;
  type: ApiServiceType;
  destinations: string[];
  terms: string;
  availableFrom: string | null;
  availableTo: string | null;
  status: ApiServiceStatus;
  ratePct?: number | null;
  reviewNote?: string;
  updatedAt: string;
};

export type ServiceBody = {
  name: string;
  code: string;
  type: ApiServiceType;
  destinations: string[];
  terms: string;
  availableFrom?: string;
  availableTo?: string;
};

export type ApiServiceImport = {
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

const vendorServicesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getSupplierServices: builder.query<ApiResponse<ApiService[]>, void>({
      query: () => `/supplier/services${qs({ limit: 100 })}`,
      providesTags: ["experiences"],
    }),
    getSupplierService: builder.query<ApiResponse<ApiService>, string>({
      query: (id) => `/supplier/services/${id}`,
      providesTags: ["experiences"],
    }),
    createSupplierService: builder.mutation<ApiResponse<{ id: string }>, ServiceBody>({
      query: (body) => ({ url: "/supplier/services", method: "POST", body }),
      invalidatesTags: ["experiences"],
    }),
    updateSupplierService: builder.mutation<ApiResponse<{ id: string }>, { id: string; body: ServiceBody }>({
      query: ({ id, body }) => ({ url: `/supplier/services/${id}`, method: "PATCH", body }),
      invalidatesTags: ["experiences"],
    }),
    submitSupplierService: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({ url: `/supplier/services/${id}/submit`, method: "POST" }),
      invalidatesTags: ["experiences"],
    }),
    pauseSupplierService: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({ url: `/supplier/services/${id}/pause`, method: "POST" }),
      invalidatesTags: ["experiences"],
    }),
    resumeSupplierService: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({ url: `/supplier/services/${id}/resume`, method: "POST" }),
      invalidatesTags: ["experiences"],
    }),
    deleteSupplierService: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({ url: `/supplier/services/${id}`, method: "DELETE" }),
      invalidatesTags: ["experiences"],
    }),
    importSupplierServices: builder.mutation<ApiResponse<ApiServiceImport>, { csv: string; dryRun: boolean }>({
      query: (body) => ({ url: "/supplier/services/import", method: "POST", body }),
      invalidatesTags: (_r, _e, arg) => (arg.dryRun ? [] : ["experiences"]),
    }),
  }),
});

export const {
  useGetSupplierServicesQuery,
  useGetSupplierServiceQuery,
  useCreateSupplierServiceMutation,
  useUpdateSupplierServiceMutation,
  useSubmitSupplierServiceMutation,
  usePauseSupplierServiceMutation,
  useResumeSupplierServiceMutation,
  useDeleteSupplierServiceMutation,
  useImportSupplierServicesMutation,
} = vendorServicesApi;
