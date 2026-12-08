import { baseApi, qs, type ApiResponse } from "../baseApi";

export type ApiTicket = {
  id: string;
  publicId: string;
  subject: string;
  category: string;
  status: "open" | "pending" | "closed";
  waitingOn: "support" | "you" | null;
  lastMessage: { text: string; at: string; from: "requester" | "admin" } | null;
  createdAt: string;
};

export type ApiMessage = {
  _id?: string;
  id?: string;
  text?: string;
  createdAt: string;
  sender: { name?: string; role?: string } | null;
};

export type NewTicket = { subject: string; category: string; message: string; idempotencyKey: string };

const vendorSupportApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getSupplierTickets: builder.query<ApiResponse<ApiTicket[]>, void>({
      query: () => `/tickets${qs({ tab: "all", limit: 100 })}`,
      providesTags: ["support"],
    }),
    getSupplierTicket: builder.query<ApiResponse<ApiTicket>, string>({
      query: (id) => `/tickets/${id}`,
      providesTags: ["support"],
    }),
    getSupplierTicketMessages: builder.query<ApiResponse<ApiMessage[]>, string>({
      query: (id) => `/messages/chat/${id}${qs({ limit: 100 })}`,
      providesTags: ["support"],
    }),
    createSupplierTicket: builder.mutation<ApiResponse<{ publicId: string }>, NewTicket>({
      query: ({ idempotencyKey, ...body }) => ({
        url: "/tickets",
        method: "POST",
        body,
        headers: { "Idempotency-Key": idempotencyKey },
      }),
      invalidatesTags: ["support"],
    }),
    sendSupplierTicketReply: builder.mutation<ApiResponse<unknown>, { chatId: string; text: string }>({
      query: (body) => ({ url: "/messages", method: "POST", body }),
      invalidatesTags: ["support"],
    }),
    closeSupplierTicket: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({ url: `/tickets/${id}/close`, method: "POST", body: {} }),
      invalidatesTags: ["support"],
    }),
    reopenSupplierTicket: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({ url: `/tickets/${id}/reopen`, method: "POST", body: {} }),
      invalidatesTags: ["support"],
    }),
  }),
});

export const {
  useGetSupplierTicketsQuery,
  useGetSupplierTicketQuery,
  useGetSupplierTicketMessagesQuery,
  useCreateSupplierTicketMutation,
  useSendSupplierTicketReplyMutation,
  useCloseSupplierTicketMutation,
  useReopenSupplierTicketMutation,
} = vendorSupportApi;
