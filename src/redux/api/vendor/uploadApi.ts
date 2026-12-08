import { baseApi, qs, type ApiResponse } from "../baseApi";

/**
 * `POST /upload` as the signed-in supplier. `purpose` picks the private folder:
 * `partner` for company documents, `booking` for rejection proof. Leave it out for a public image (logo).
 */
export type UploadArgs = { file: File; purpose?: "partner" | "booking" };

const vendorUploadApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    uploadSupplierFile: builder.mutation<ApiResponse<{ url: string }>, UploadArgs>({
      query: ({ file, purpose }) => {
        const body = new FormData();
        body.set("file", file);
        return {
          url: `/upload${purpose ? qs({ visibility: "private", purpose }) : ""}`,
          method: "POST",
          body,
        };
      },
    }),
  }),
});

export const { useUploadSupplierFileMutation } = vendorUploadApi;
