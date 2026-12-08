"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { roleHome, SET_PASSWORD_PATH, type Role } from "@/config/roles";
import { selectUser, type AuthUser } from "@/redux/features/authSlice";
import { useAppSelector } from "@/redux/hooks";

/**
 * Client-side portal guard (src/proxy.ts already routes by cookie; this covers the Redux state).
 * Returns the user when they may see this portal, otherwise null while it redirects.
 */
export function usePortalGuard(role: Role): AuthUser | null {
  const router = useRouter();
  const pathname = usePathname();
  const user = useAppSelector(selectUser);

  useEffect(() => {
    if (!user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    else if (user.mustChangePassword) router.replace(SET_PASSWORD_PATH);
    else if (user.role !== role) router.replace(roleHome[user.role]);
  }, [user, role, router, pathname]);

  return user && user.role === role && !user.mustChangePassword ? user : null;
}
