"use client";

import { Mail } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { AuthPortal } from "@/features/auth/portal";
import { isEmail } from "@/features/auth/validation";
import { AuthField } from "./auth-field";
import { AuthHead, AuthSubmit, AuthTextLink } from "./auth-parts";

type ForgotFormProps = {
  portal: Pick<AuthPortal, "emailDomain" | "accountNoun">;
  initialEmail?: string;
};

export function ForgotForm({ portal, initialEmail = "" }: ForgotFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState(initialEmail);
  const [error, setError] = useState<string | undefined>();

  function submit(e: FormEvent) {
    e.preventDefault();
    const value = email.trim().toLowerCase();
    if (!isEmail(value)) return setError("Enter a valid work email address.");
    if (!value.endsWith(`@${portal.emailDomain}`)) {
      return setError(
        `We have no ${portal.accountNoun} account for that address. Check the spelling, or ask another administrator to add you.`,
      );
    }
    router.push("/forgot-password/sent?email=" + encodeURIComponent(value));
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-6">
      <AuthHead title="Forgot password" subtitle="Enter your work email and we will send you a link to set a new one." />
      <AuthField
        label="Work email"
        type="email"
        icon={Mail}
        value={email}
        onChange={(v) => {
          setEmail(v);
          setError(undefined);
        }}
        placeholder={`you@${portal.emailDomain}`}
        autoComplete="email"
        error={error}
      />
      <AuthSubmit>Send reset link</AuthSubmit>
      <AuthTextLink href="/login">Back to sign in</AuthTextLink>
    </form>
  );
}
