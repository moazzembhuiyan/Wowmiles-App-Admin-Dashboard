"use client";

import { Check, LockKeyhole } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useAuthActions } from "./use-auth-actions";
import { cn } from "@/lib/cn";
import { AuthField } from "./auth-field";
import { AuthHead, AuthSubmit } from "./auth-parts";

export function ResetForm({ email, token }: { email: string | null; token: string }) {
  const { resetPasswordAction } = useAuthActions();
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [pending, setPending] = useState(false);
  const [formError, setFormError] = useState<string | undefined>();

  const rules = [
    { label: "At least 10 characters", ok: password.length >= 10 },
    { label: "One number", ok: /\d/.test(password) },
    { label: "One capital letter", ok: /[A-Z]/.test(password) },
  ];
  const allRulesMet = rules.every((r) => r.ok);
  const confirmError =
    confirm.length > 0 && confirm !== password
      ? "Passwords do not match."
      : submitted && !confirm
        ? "Confirm your new password."
        : undefined;

  async function submit(e: FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    if (!allRulesMet || confirm !== password) return;
    setPending(true);
    setFormError(undefined);
    const result = await resetPasswordAction(token, password).catch(() => ({ error: "Could not reach the server. Try again." }));
    if ("ok" in result) return router.push("/reset-password/success");
    if ("expired" in result && result.expired) return router.push("/reset-password/expired");
    setPending(false);
    setFormError(result.error);
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-6">
      <AuthHead title="Set a new password" subtitle={email ? "For " + email : undefined} />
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
      <AuthSubmit pending={pending}>{pending ? "Saving…" : "Save new password"}</AuthSubmit>
    </form>
  );
}
