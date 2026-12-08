import type { AdminRole } from "@/config/permissions";
import { baseApi, qs, type ApiResponse } from "./baseApi";

export type ApiTicketPriority = "low" | "medium" | "high" | "urgent";
export type ApiTicketStatus = "open" | "pending" | "closed";

export type ApiTicket = {
  id: string;
  publicId?: string;
  subject?: string;
  category?: string;
  priority: ApiTicketPriority;
  status: ApiTicketStatus;
  slaDueAt?: string | null;
  createdAt: string;
  related?: { type: string; publicId?: string } | null;
  requester?: { name?: string; agencyName?: string | null } | null;
  assignee?: { id: string; name: string } | null;
};

export type ApiTicketMessage = { text?: string; createdAt: string; sender?: { name?: string; role?: string } | null };

/** The fields of `/admin/team` the owner picker needs. */
export type ApiSupportOwner = {
  id: string;
  name: string;
  email: string;
  adminRole: AdminRole;
  status: "active" | "pending" | "blocked";
};

export type TicketListParams = { page: number; limit: number; searchTerm?: string };

const supportApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAdminTickets: builder.query<ApiResponse<ApiTicket[]>, TicketListParams>({
      query: (params) => `/admin/tickets${qs(params)}`,
      providesTags: ["support"],
    }),
    getAdminTicket: builder.query<ApiResponse<ApiTicket>, string>({
      query: (id) => `/admin/tickets/${encodeURIComponent(id)}`,
      providesTags: ["support"],
    }),
    getTicketMessages: builder.query<ApiResponse<ApiTicketMessage[]>, string>({
      query: (id) => `/messages/chat/${encodeURIComponent(id)}${qs({ limit: 100, sort: "createdAt" })}`,
      providesTags: ["support"],
    }),
    /** Admins who could own a ticket; filtered by role and status in the UI. */
    getSupportOwners: builder.query<ApiResponse<ApiSupportOwner[]>, void>({
      query: () => `/admin/team${qs({ limit: 100 })}`,
      providesTags: ["team"],
    }),
    closeTicket: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({ url: `/tickets/${encodeURIComponent(id)}/close`, method: "POST", body: {} }),
      invalidatesTags: ["support", "dashboard"],
    }),
    replyToTicket: builder.mutation<ApiResponse<unknown>, { id: string; text: string }>({
      query: ({ id, text }) => ({ url: "/messages", method: "POST", body: { chatId: id, text } }),
      invalidatesTags: ["support"],
    }),
    assignTicket: builder.mutation<ApiResponse<unknown>, { id: string; assignee: string }>({
      query: ({ id, assignee }) => ({ url: `/chats/${encodeURIComponent(id)}/assign`, method: "PATCH", body: { assignee } }),
      invalidatesTags: ["support"],
    }),
    setTicketPriority: builder.mutation<ApiResponse<unknown>, { id: string; priority: ApiTicketPriority }>({
      query: ({ id, priority }) => ({ url: `/chats/${encodeURIComponent(id)}/priority`, method: "PATCH", body: { priority } }),
      invalidatesTags: ["support"],
    }),
    setTicketStatus: builder.mutation<ApiResponse<unknown>, { id: string; status: ApiTicketStatus }>({
      query: ({ id, status }) => ({ url: `/chats/${encodeURIComponent(id)}/status`, method: "PATCH", body: { status } }),
      invalidatesTags: ["support", "dashboard"],
    }),
  }),
});

export const {
  useGetAdminTicketsQuery,
  useGetAdminTicketQuery,
  useGetTicketMessagesQuery,
  useGetSupportOwnersQuery,
  useCloseTicketMutation,
  useReplyToTicketMutation,
  useAssignTicketMutation,
  useSetTicketPriorityMutation,
  useSetTicketStatusMutation,
} = supportApi;
