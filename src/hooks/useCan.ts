"use client";

import { can, type Permission } from "@/config/permissions";
import { selectAdminRole } from "@/redux/features/authSlice";
import { useAppSelector } from "@/redux/hooks";

/** `useCan()("bookings.write")`: whether the signed-in admin may do it. Hide write controls with it. */
export function useCan() {
  const role = useAppSelector(selectAdminRole);
  return (permission: Permission) => can(role, permission);
}
