import { baseApi, type ApiResponse } from "./baseApi";

export type LoginData = {
  user: { name: string; email: string; role: string; adminRole?: string; needsPasswordChange?: boolean };
  accessToken: string;
  refreshToken: string;
  refreshTokenExpiresAt: string;
};

export type Me = {
  id: string;
  name: string;
  email: string | null;
  role: string;
  adminRole?: string;
  needsPasswordChange?: boolean;
};

const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    signIn: builder.mutation<ApiResponse<LoginData>, { email: string; password: string }>({
      query: (body) => ({ url: "/auth/login-with-email", method: "POST", body }),
    }),

    /** The backend answers the same for every address, so nothing here reveals an account. */
    forgetPassword: builder.mutation<ApiResponse<unknown>, { email: string }>({
      query: ({ email }) => ({ url: "/auth/forgot-password", method: "POST", body: { email, method: "link" } }),
    }),

    /** True while the emailed link is real, unused and unexpired. */
    verifyResetLink: builder.query<ApiResponse<{ email: string | null }>, string>({
      query: (token) => ({ url: "/auth/reset-password/verify", method: "POST", body: { token } }),
    }),

    resetPassword: builder.mutation<ApiResponse<unknown>, { token: string; password: string }>({
      query: ({ token, password }) => ({
        url: "/auth/reset-password",
        method: "POST",
        body: { token, password, confirmPassword: password },
      }),
    }),

    /** The backend then ends every session, so the caller signs in again. */
    changePassword: builder.mutation<ApiResponse<unknown>, { currentPassword: string; password: string }>({
      query: ({ currentPassword, password }) => ({
        url: "/auth/change-password",
        method: "POST",
        body: { currentPassword, password, confirmPassword: password },
      }),
    }),

    logoutRequest: builder.mutation<ApiResponse<unknown>, { refreshToken: string }>({
      query: (body) => ({ url: "/auth/logout", method: "POST", body }),
    }),

    getMyProfile: builder.query<ApiResponse<Me>, void>({
      query: () => "/auth/me",
      providesTags: ["auth"],
    }),

    updateProfile: builder.mutation<ApiResponse<unknown>, { name: string }>({
      query: (body) => ({ url: "/users/me", method: "PUT", body }),
      invalidatesTags: ["auth"],
    }),
  }),
});

export const {
  useSignInMutation,
  useForgetPasswordMutation,
  useVerifyResetLinkQuery,
  useResetPasswordMutation,
  useChangePasswordMutation,
  useLogoutRequestMutation,
  useGetMyProfileQuery,
  useUpdateProfileMutation,
} = authApi;
