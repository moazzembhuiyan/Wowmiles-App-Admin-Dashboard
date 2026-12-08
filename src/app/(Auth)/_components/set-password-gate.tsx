"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { selectUser } from "@/redux/features/authSlice";
import { useAppSelector } from "@/redux/hooks";
import { SetPasswordForm } from "./set-password-form";

/** Only a signed-in account can set its password here; anyone else goes to /login. */
export function SetPasswordGate() {
  const router = useRouter();
  const user = useAppSelector(selectUser);

  useEffect(() => {
    if (!user) router.replace("/login");
  }, [user, router]);

  return user ? <SetPasswordForm email={user.email} /> : null;
}
