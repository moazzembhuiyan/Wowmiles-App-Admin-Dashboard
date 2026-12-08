"use client";

import { Check, KeyRound, LockKeyhole } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { startRouteProgress } from "@/components/layout/route-progress-events";
import { useAuthActions } from "./use-auth-actions";
import { cn } from "@/lib/cn";
import { AuthField } from "./auth-field";
import { AuthHead, AuthSubmit } from "./auth-parts";

/** First sign-in of an invited account: replace the emailed temporary password. */
export function SetPasswordForm({ email }: { email: string }) {
  const { logoutAction, setPasswordAction } = useAuthActions();
  const router = useRouter();
  const [current, setCurrent] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [pending, setPending] = useState(false);
  const [formError, setFormError] = useState<string>();

  const rules = [
    { label: "At least 10 characters", ok: password.length >= 10 },
    { label: "One number", ok: /\d/.test(password) },
    { label: "One capital letter", ok: /[A-Z]/.test(password) },
    { label: "Different from the temporary password", ok: password.length > 0 && password !== current },
  ];
  const allRulesMet = rules.every((r) => r.ok);
  const currentError = submitted && !current ? "Enter the temporary password from your invite email." : undefined;
  const confirmError =
    confirm.length > 0 && confirm !== password
      ? "Passwords do not match."
      : submitted && !confirm
        ? "Confirm your new password."
        : undefined;

  async function submit(e: FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    setFormError(undefined);
    if (!current || !allRulesMet || confirm !== password) return;
    setPending(true);
    const result = await setPasswordAction(current, password).catch(() => ({
      error: "Could not reach the server. Try again.",
    }));
    if ("home" in result) {
      startRouteProgress();
      window.location.assign(result.home);
      return;
    }
    setPending(false);
    setFormError(result.error);
  }

  async function signOut() {
    await logoutAction().catch(() => null);
    startRouteProgress();
    router.push("/login");
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-6">
      <AuthHead
        title="Set your password"
        subtitle={`You signed in to ${email} with a temporary password. Choose your own to continue.`}
      />
      <AuthField
        label="Temporary password"
        type="password"
        icon={KeyRound}
        value={current}
        onChange={(value) => {
          setCurrent(value);
          setFormError(undefined);
        }}
        placeholder="From your invite email"
        autoComplete="current-password"
        error={currentError}
      />
      <AuthField
        label="New password"
        type="password"
        icon={LockKeyhole}
        value={password}
        onChange={setPassword}
        placeholder="New password"
        autoComplete="new-password"
        invalid={submitted && !allRulesMet}
      />
      <AuthField
        label="Confirm new password"
        type="password"
        icon={LockKeyhole}
        value={confirm}
        onChange={setConfirm}
        placeholder="Repeat new password"
        autoComplete="new-password"
        error={confirmError}
      />
      <ul className="flex flex-col gap-2">
        {rules.map((rule) => (
          <li
            key={rule.label}
            className={cn(
              "flex items-center gap-2 text-[14px] leading-5",
              rule.ok ? "text-success-ink" : submitted ? "text-error-ink" : "text-ink-tertiary",
            )}
          >
            <Check size={14} className={rule.ok ? "" : "opacity-40"} />
            {rule.label}
          </li>
        ))}
      </ul>
      {formError && (
        <p role="alert" className="rounded-xl bg-error-subtle px-4 py-3 text-[14px] leading-5 text-error-ink">
          {formError}
        </p>
      )}
      <AuthSubmit pending={pending}>{pending ? "Saving…" : "Save password and continue"}</AuthSubmit>
      <button
        type="button"
        onClick={signOut}
        className="flex w-full items-center justify-center text-[14px] font-semibold leading-5 text-brand hover:underline"
      >
        Sign out
      </button>
    </form>
  );
}
