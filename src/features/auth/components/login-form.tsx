"use client";

import { LockKeyhole, Mail } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { startRouteProgress } from "@/components/layout/route-progress-events";
import { loginAction } from "@/features/auth/actions";
import type { AuthPortal } from "@/features/auth/portal";
import { isEmail } from "@/features/auth/validation";
import { AuthField } from "./auth-field";
import { AuthHead, AuthSubmit, AuthTextLink } from "./auth-parts";

type FieldErrors = { email?: string; password?: string; form?: string };

export function LoginForm({ portal }: { portal: Pick<AuthPortal, "audience" | "emailDomain" | "apply"> }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [pending, setPending] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const next: FieldErrors = {};
    if (!isEmail(email.trim())) next.email = "Enter a valid work email address.";
    if (!password) next.password = "Enter your password.";
    if (Object.keys(next).length === 0) {
      setPending(true);
      const result = await loginAction(email, password).catch(() => ({ error: "Could not reach the server. Try again." }));
      if ("home" in result) {
        startRouteProgress();
        window.location.assign(result.home);
        return;
      }
      setPending(false);
      next.form = result.error;
    }
    setErrors(next);
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-6">
      <AuthHead title="Sign in" subtitle={portal.audience} />
      <AuthField
        label="Work email"
        type="email"
        icon={Mail}
        value={email}
        onChange={(value) => {
          setEmail(value);
          setErrors((current) => ({ ...current, email: undefined, form: undefined }));
        }}
        placeholder={`you@${portal.emailDomain}`}
        autoComplete="email"
        error={errors.email}
      />
      <AuthField
        label="Password"
        type="password"
        icon={LockKeyhole}
        value={password}
        onChange={(value) => {
          setPassword(value);
          setErrors((current) => ({ ...current, password: undefined, form: undefined }));
        }}
        placeholder="Enter your password"
        autoComplete="current-password"
        error={errors.password}
      />
      <div className="flex items-center justify-between gap-3 text-[14px] leading-5">
        <span className="text-ink-tertiary">Single sign-on available</span>
        <Link href="/forgot-password" className="font-semibold text-brand hover:underline">
          Forgot password?
        </Link>
      </div>
      {errors.form && (
        <p role="alert" className="rounded-xl bg-error-subtle px-4 py-3 text-[14px] leading-5 text-error-ink">
          {errors.form}
        </p>
      )}
      <AuthSubmit pending={pending}>{pending ? "Signing in…" : "Sign in"}</AuthSubmit>
      {portal.apply && <AuthTextLink href={portal.apply.href}>{portal.apply.label}</AuthTextLink>}
    </form>
  );
}
