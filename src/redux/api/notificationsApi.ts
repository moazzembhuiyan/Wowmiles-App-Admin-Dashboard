import { baseApi, qs, type ApiResponse } from "./baseApi";

export type AnnouncementStatus = "draft" | "scheduled" | "sending" | "sent" | "cancelled" | "expired" | "failed";

export type AnnouncementAudience = {
  roles: string[];
  tiers: string[];
  countries: string[];
  verifiedOnly: boolean;
  userIds: string[];
};

export type AnnouncementChannels = { inApp: boolean; push: boolean; email: boolean };

export type ApiAnnouncement = {
  id: string;
  publicId: string;
  title: string;
  body?: string;
  category: string;
  audience: AnnouncementAudience;
  channels: AnnouncementChannels;
  status: AnnouncementStatus;
  scheduledAt: string | null;
  expiresAt?: string | null;
  sentAt: string | null;
  stats: { openedPct: number };
};

export type ApiNotificationTemplate = {
  key: string;
  category: string;
  params: string[];
  en: { title: string; message: string };
};

export type AnnouncementFields = {
  title: string;
  body: string;
  category: string;
  scheduledAt: string | null;
  expiresAt: string | null;
};

export type CreateAnnouncementBody = AnnouncementFields & {
  audience?: AnnouncementAudience;
  channels?: AnnouncementChannels;
  link: null;
};

export type UpdateAnnouncementBody = AnnouncementFields & {
  audience?: AnnouncementAudience;
  channels?: AnnouncementChannels;
};

type ListArgs = { page: number; limit: number; searchTerm?: string };

const notificationsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAnnouncements: builder.query<ApiResponse<ApiAnnouncement[]>, ListArgs>({
      query: (args) => `/admin/announcements${qs(args)}`,
      providesTags: ["notifications"],
    }),

    getAnnouncement: builder.query<ApiResponse<ApiAnnouncement>, string>({
      query: (id) => `/admin/announcements/${encodeURIComponent(id)}`,
      providesTags: ["notifications"],
    }),

    /** How many people an audience reaches. A mutation so it runs on demand and is never cached. */
    previewAudience: builder.mutation<ApiResponse<{ count: number }>, AnnouncementAudience>({
      query: (audience) => ({ url: "/admin/announcements/audience-preview", method: "POST", body: { audience } }),
    }),

    createAnnouncement: builder.mutation<ApiResponse<{ id: string }>, CreateAnnouncementBody>({
      query: (body) => ({ url: "/admin/announcements", method: "POST", body }),
      invalidatesTags: ["notifications"],
    }),

    updateAnnouncement: builder.mutation<ApiResponse<{ id: string }>, { id: string; body: UpdateAnnouncementBody }>({
      query: ({ id, body }) => ({ url: `/admin/announcements/${id}`, method: "PATCH", body }),
      invalidatesTags: ["notifications"],
    }),

    sendAnnouncement: builder.mutation<ApiResponse<unknown>, { id: string; scheduledAt?: string | null; key: string }>({
      query: ({ id, scheduledAt, key }) => ({
        url: `/admin/announcements/${id}/send`,
        method: "POST",
        body: scheduledAt ? { scheduledAt } : {},
        headers: { "Idempotency-Key": key },
      }),
      invalidatesTags: ["notifications"],
    }),

    cancelAnnouncement: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({ url: `/admin/announcements/${id}/cancel`, method: "POST", body: {} }),
      invalidatesTags: ["notifications"],
    }),

    deleteAnnouncement: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({ url: `/admin/announcements/${id}`, method: "DELETE" }),
      invalidatesTags: ["notifications"],
    }),

    getNotificationTemplates: builder.query<ApiResponse<ApiNotificationTemplate[]>, void>({
      query: () => "/admin/notification-templates",
      providesTags: ["notifications"],
    }),
  }),
});

export const {
  useGetAnnouncementsQuery,
  useGetAnnouncementQuery,
  usePreviewAudienceMutation,
  useCreateAnnouncementMutation,
  useUpdateAnnouncementMutation,
  useSendAnnouncementMutation,
  useCancelAnnouncementMutation,
  useDeleteAnnouncementMutation,
  useGetNotificationTemplatesQuery,
} = notificationsApi;
