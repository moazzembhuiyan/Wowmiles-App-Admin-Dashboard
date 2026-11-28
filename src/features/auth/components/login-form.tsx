"use client";

import { LockKeyhole, Mail } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { startRouteProgress } from "@/components/layout/route-progress-events";
import { demoUsers, authenticate } from "@/features/auth/data/demo-users";
import type { AuthPortal } from "@/features/auth/portal";
import { ADMIN_ROLE_LABEL } from "@/features/auth/permissions";
import { roleHome } from "@/features/auth/roles";
import { startSession } from "@/features/auth/session";
import { isEmail } from "@/features/auth/validation";
import { AuthField } from "./auth-field";
import { AuthHead, AuthSubmit, AuthTextLink } from "./auth-parts";

type FieldErrors = { email?: string; password?: string; form?: string };

function DemoCredentials({ onPick }: { onPick: (user: (typeof demoUsers)[number]) => void }) {
  return (
    <div className="rounded-xl border border-dashed border-hairline bg-surface-alt p-4">
      <p className="text-[11px] font-bold uppercase leading-[14px] tracking-[0.99px] text-ink-tertiary">
        Demo accounts
      </p>
      <ul className="mt-2 flex flex-col gap-1.5">
        {demoUsers.map((user) => (
          <li key={user.email}>
            <button
              type="button"
              onClick={() => onPick(user)}
              className="w-full rounded-lg px-2 py-1.5 text-left text-[13px] leading-5 text-ink hover:bg-surface"
            >
              <span className="font-semibold capitalize">{user.adminRole ? ADMIN_ROLE_LABEL[user.adminRole] : user.role}</span>
              <span className="text-ink-tertiary">
                {" "}· {user.email} / {user.password}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function LoginForm({ portal }: { portal: Pick<AuthPortal, "audience" | "emailDomain" | "apply"> }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [pending, setPending] = useState(false);

  function submit(e: FormEvent) {
    e.preventDefault();
    const next: FieldErrors = {};
    if (!isEmail(email.trim())) next.email = "Enter a valid work email address.";
    if (!password) next.password = "Enter your password.";
    if (Object.keys(next).length === 0) {
      const user = authenticate(email, password);
      if (user) {
        startSession(user.role, user.adminRole);
        setPending(true);
        startRouteProgress();
        window.location.assign(roleHome[user.role]);
        return;
      }
      next.form = "That email and password do not match an account.";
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
      <DemoCredentials onPick={(u) => { setEmail(u.email); setPassword(u.password); setErrors({}); }} />
    </form>
  );
}
