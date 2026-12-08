import { baseApi, qs, type ApiResponse } from "./baseApi";

export type ApiEvent = {
  _id: string;
  title: string;
  type?: string;
  venue?: string;
  city?: string;
  isOnline?: boolean;
  sponsor?: string;
  sponsorSupplier?: { name: string } | string | null;
  organiser?: { name: string } | null;
  startsAt: string;
  endsAt: string;
  status: "draft" | "published" | "cancelled" | "ended";
  milesOnAttendance: number;
  budgetEurMinor: number | null;
  awardedMiles: number;
  awardedCount: number;
  awardedEurMinor: number;
  overLimit: boolean;
  award: { mode: "fixed" | "range"; fixedMiles: number | null; minMiles: number | null; maxMiles: number | null; stepMiles: number | null };
};

export type ApiRegistration = {
  _id: string;
  status: "registered" | "attended" | "cancelled";
  attendedAt?: string | null;
  awardedMiles: number | null;
  agent: { name?: string; agencyName?: string; tier?: string } | null;
};

/** `meta.summary` of `GET /admin/events`. */
export type EventsSummary = { budgetEurMinor?: number; awardedMiles?: number };
/** `meta.summary` of `GET /events/:id/registrations`. */
export type RegistrationsSummary = { attended?: number; awardedMiles?: number };

/** Shared fields of `POST /events` and `PATCH /events/:id`. */
export type EventBody = {
  title: string;
  venue: string;
  sponsor: string;
  sponsorSupplier?: string;
  type?: string;
  startsAt: string;
  endsAt: string;
  milesOnAttendance: number;
  budgetEurMinor: number;
  awardMinMiles?: number;
  awardMaxMiles?: number;
  awardStepMiles?: number;
};

const eventsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAdminEvents: builder.query<ApiResponse<ApiEvent[]>, { page: number; limit: number; searchTerm?: string }>({
      query: (params) => `/admin/events${qs(params)}`,
      providesTags: ["events"],
    }),
    getEvent: builder.query<ApiResponse<ApiEvent>, string>({
      query: (id) => `/events/${id}`,
      providesTags: ["events"],
    }),
    getEventRegistrations: builder.query<ApiResponse<ApiRegistration[]>, string>({
      query: (id) => `/events/${id}/registrations${qs({ limit: 100 })}`,
      providesTags: ["events"],
    }),
    createEvent: builder.mutation<ApiResponse<{ _id: string }>, EventBody>({
      query: (body) => ({ url: "/events", method: "POST", body }),
      invalidatesTags: ["events"],
    }),
    publishEvent: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({ url: `/events/${id}/publish`, method: "POST", body: {} }),
      invalidatesTags: ["events"],
    }),
    updateEvent: builder.mutation<ApiResponse<unknown>, { id: string; body: Partial<EventBody> }>({
      query: ({ id, body }) => ({ url: `/events/${id}`, method: "PATCH", body }),
      invalidatesTags: ["events"],
    }),
    cancelEvent: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({ url: `/events/${id}/cancel`, method: "POST", body: {} }),
      invalidatesTags: ["events"],
    }),
    /** The key is created once per award intent and reused on retry. */
    awardEventMiles: builder.mutation<
      ApiResponse<unknown>,
      { eventId: string; registration: string; miles: number; reason: string; idempotencyKey: string }
    >({
      query: ({ eventId, registration, miles, reason, idempotencyKey }) => ({
        url: `/admin/events/${eventId}/awards`,
        method: "POST",
        body: { registration, miles, reason },
        headers: { "Idempotency-Key": idempotencyKey },
      }),
      invalidatesTags: ["events", "loyalty"],
    }),
  }),
});

export const {
  useGetAdminEventsQuery,
  useGetEventQuery,
  useGetEventRegistrationsQuery,
  useCreateEventMutation,
  usePublishEventMutation,
  useUpdateEventMutation,
  useCancelEventMutation,
  useAwardEventMilesMutation,
} = eventsApi;
