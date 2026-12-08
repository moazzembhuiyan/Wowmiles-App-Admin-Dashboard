import type { AdminRole } from "@/config/permissions";
import { baseApi, type ApiResponse } from "./baseApi";

export type ApiTeamMember = {
  id: string;
  name: string;
  email: string;
  adminRole: AdminRole;
  status: "active" | "pending" | "blocked";
  invite: { expiresAt: string; isExpired: boolean } | null;
  lastLoginAt: string | null;
};

export type TeamPermissions = { permissions: { key: string; roles: AdminRole[] }[] };

const teamApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getTeam: builder.query<ApiResponse<ApiTeamMember[]>, void>({
      query: () => "/admin/team?limit=100",
      providesTags: ["team"],
    }),

    /** What each role may do, as `<area>.view|write` keys. */
    getTeamPermissions: builder.query<ApiResponse<TeamPermissions>, void>({
      query: () => "/admin/team/permissions",
      providesTags: ["team"],
    }),

    inviteMember: builder.mutation<ApiResponse<unknown>, { name: string; email: string; adminRole: AdminRole; key: string }>({
      query: ({ key, ...body }) => ({
        url: "/admin/team/invite",
        method: "POST",
        body,
        headers: { "Idempotency-Key": key },
      }),
      invalidatesTags: ["team"],
    }),

    changeMemberRole: builder.mutation<ApiResponse<unknown>, { id: string; adminRole: AdminRole }>({
      query: ({ id, adminRole }) => ({ url: `/admin/team/${id}`, method: "PATCH", body: { adminRole } }),
      invalidatesTags: ["team"],
    }),

    suspendMember: builder.mutation<ApiResponse<unknown>, { id: string; reason: string }>({
      query: ({ id, reason }) => ({ url: `/admin/team/${id}/suspend`, method: "POST", body: { reason } }),
      invalidatesTags: ["team"],
    }),

    reinstateMember: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({ url: `/admin/team/${id}/reinstate`, method: "POST" }),
      invalidatesTags: ["team"],
    }),

    revokeInvite: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({ url: `/admin/team/${id}/invite`, method: "DELETE" }),
      invalidatesTags: ["team"],
    }),

    removeMember: builder.mutation<ApiResponse<unknown>, string>({
      query: (id) => ({ url: `/admin/team/${id}`, method: "DELETE" }),
      invalidatesTags: ["team"],
    }),
  }),
});

export const {
  useGetTeamQuery,
  useGetTeamPermissionsQuery,
  useInviteMemberMutation,
  useChangeMemberRoleMutation,
  useSuspendMemberMutation,
  useReinstateMemberMutation,
  useRevokeInviteMutation,
  useRemoveMemberMutation,
} = teamApi;
