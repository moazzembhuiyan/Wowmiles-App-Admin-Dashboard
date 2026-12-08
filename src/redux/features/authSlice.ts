import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { AdminRole } from "@/config/permissions";
import type { Role } from "@/config/roles";
import { clearRoutingCookies, setRoutingCookies } from "@/utils/token";

export type AuthUser = {
  name: string;
  email: string;
  role: Role;
  /** Only for role "admin". */
  adminRole: AdminRole | null;
  photoUrl?: string | null;
  /** Invited account still on its emailed temporary password. */
  mustChangePassword: boolean;
};

type AuthState = {
  user: AuthUser | null;
  token: string | null;
  refreshToken: string | null;
  refreshTokenExpiresAt: string | null;
};

const initialState: AuthState = {
  user: null,
  token: null,
  refreshToken: null,
  refreshTokenExpiresAt: null,
};

export type SetUserPayload = {
  user: AuthUser;
  token: string;
  refreshToken: string;
  refreshTokenExpiresAt: string | null;
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<SetUserPayload>) => {
      const { user, token, refreshToken, refreshTokenExpiresAt } = action.payload;
      state.user = user;
      state.token = token;
      state.refreshToken = refreshToken;
      state.refreshTokenExpiresAt = refreshTokenExpiresAt;
      setRoutingCookies(token, user.role, refreshTokenExpiresAt);
    },

    /** After a refresh: new tokens, same user. */
    setTokens: (
      state,
      action: PayloadAction<{ token: string; refreshToken: string; refreshTokenExpiresAt: string | null }>,
    ) => {
      state.token = action.payload.token;
      state.refreshToken = action.payload.refreshToken;
      state.refreshTokenExpiresAt = action.payload.refreshTokenExpiresAt;
      if (state.user) setRoutingCookies(action.payload.token, state.user.role, action.payload.refreshTokenExpiresAt);
    },

    updateUser: (state, action: PayloadAction<Partial<AuthUser>>) => {
      if (state.user) state.user = { ...state.user, ...action.payload };
    },

    logout: (state) => {
      clearRoutingCookies();
      state.user = null;
      state.token = null;
      state.refreshToken = null;
      state.refreshTokenExpiresAt = null;
    },
  },
});

type RootLike = { auth: AuthState };
export const selectUser = (state: RootLike) => state.auth.user;
export const selectToken = (state: RootLike) => state.auth.token;
export const selectAdminRole = (state: RootLike) => state.auth.user?.adminRole ?? "read_only";

export const { setUser, setTokens, updateUser, logout } = authSlice.actions;

export default authSlice.reducer;
