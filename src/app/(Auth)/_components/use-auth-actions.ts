"use client";

import { roleHome, safeReturnPath, SET_PASSWORD_PATH } from "@/config/roles";
import { useLogout } from "@/hooks/useLogout";
import {
  useChangePasswordMutation,
  useForgetPasswordMutation,
  useResetPasswordMutation,
  useSignInMutation,
} from "@/redux/api/authApi";
import { baseApi } from "@/redux/api/baseApi";
import { logout, selectUser, setUser } from "@/redux/features/authSlice";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { persistor } from "@/redux/store";
import { parseApiError } from "@/utils/customMessage";
import { toSession } from "@/utils/session";

export type ResetResult = { ok: true } | { error: string; expired?: boolean };

/**
 * The auth screens' actions on RTK Query. Same names and results as the old server actions,
 * so the forms keep their markup and behaviour.
 */
export function useAuthActions() {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectUser);
  const [signIn] = useSignInMutation();
  const [forgetPassword] = useForgetPasswordMutation();
  const [resetPassword] = useResetPasswordMutation();
  const [changePassword] = useChangePasswordMutation();
  const [logoutAndLeave] = useLogout();

  /** Signs in and stores the session; returns where to go. */
  async function signInAs(email: string, password: string): Promise<{ role: ReturnType<typeof toSession> } | { error: string }> {
    try {
      const res = await signIn({ email: email.trim().toLowerCase(), password }).unwrap();
      const session = toSession(res.data);
      if (!session) return { error: "This account does not have access to the dashboard." };
      dispatch(baseApi.util.resetApiState());
      dispatch(setUser(session));
      // The forms navigate with a full page load: write the session to storage first.
      await persistor.flush();
      return { role: session };
    } catch (err) {
      const parsed = parseApiError(err, "Could not reach the server. Try again.");
      return { error: parsed.status === 401 ? "That email and password do not match an account." : parsed.message };
    }
  }

  async function loginAction(email: string, password: string, next?: string): Promise<{ home: string } | { error: string }> {
    const result = await signInAs(email, password);
    if ("error" in result || !result.role) return "error" in result ? result : { error: "Could not sign in." };
    const { role, mustChangePassword } = result.role.user;
    if (mustChangePassword) return { home: SET_PASSWORD_PATH };
    return { home: safeReturnPath(next, role) ?? roleHome[role] };
  }

  /** The backend answers the same for every address, so nothing here reveals an account. */
  async function forgotPasswordAction(email: string): Promise<void> {
    await forgetPassword({ email: email.trim().toLowerCase() }).unwrap().catch(() => null);
  }

  async function resetPasswordAction(token: string, password: string): Promise<ResetResult> {
    try {
      await resetPassword({ token, password }).unwrap();
      return { ok: true };
    } catch (err) {
      const parsed = parseApiError(err, "Could not reach the server. Try again.");
      if (parsed.status === 401) return { error: "This link is invalid or has expired.", expired: true };
      return { error: parsed.message };
    }
  }

  /**
   * Replaces an invited account's temporary password. The backend then ends every session,
   * so we sign in again with the new password.
   */
  async function setPasswordAction(currentPassword: string, password: string): Promise<{ home: string } | { error: string }> {
    if (!user) return { error: "Your session has ended. Sign in again." };
    try {
      await changePassword({ currentPassword, password }).unwrap();
    } catch (err) {
      const parsed = parseApiError(err, "Could not reach the server. Try again.");
      return { error: parsed.status === 403 ? "The temporary password is not correct." : parsed.message };
    }
    const result = await signInAs(user.email, password);
    if ("error" in result || !result.role) {
      dispatch(logout());
      return { home: "/login" };
    }
    return { home: roleHome[result.role.user.role] };
  }

  async function logoutAction() {
    await logoutAndLeave();
  }

  return { loginAction, forgotPasswordAction, resetPasswordAction, setPasswordAction, logoutAction, user };
}
