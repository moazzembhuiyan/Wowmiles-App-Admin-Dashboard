"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useVerifyResetLinkQuery } from "@/redux/api/authApi";
import { ResetForm } from "./reset-form";

/** Checks the emailed link (`POST /auth/reset-password/verify`) before showing the form; a bad link goes to /reset-password/expired. */
export function ResetLink({ token }: { token?: string }) {
  const router = useRouter();
  const link = useVerifyResetLinkQuery(token ?? "", { skip: !token });
  const invalid = !token || link.isError;

  useEffect(() => {
    if (invalid) router.replace("/reset-password/expired");
  }, [invalid, router]);

  if (invalid || !link.data) return null;
  return <ResetForm email={link.data.data.email} token={token!} />;
}
