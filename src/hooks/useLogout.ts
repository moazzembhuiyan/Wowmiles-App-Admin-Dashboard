"use client";

import { useRouter } from "next/navigation";
import { useLogoutRequestMutation } from "@/redux/api/authApi";
import { baseApi } from "@/redux/api/baseApi";
import { logout } from "@/redux/features/authSlice";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";

/** Ends the backend session (best effort), clears local auth and the API cache, then goes to /login. */
export function useLogout() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const refreshToken = useAppSelector((s) => s.auth.refreshToken);
  const [logoutRequest, { isLoading }] = useLogoutRequestMutation();

  const run = async () => {
    if (refreshToken) await logoutRequest({ refreshToken }).unwrap().catch(() => null);
    dispatch(logout());
    dispatch(baseApi.util.resetApiState());
    router.replace("/login");
  };

  return [run, isLoading] as const;
}
