"use client";

import { Mail } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition, type FormEvent } from "react";
import { AuthField } from "@/features/auth/components/auth-field";
import { AuthHead, AuthSubmit } from "@/features/auth/components/auth-parts";
import { resendApplicationCode, verifyApplicationEmail } from "@/features/vendor/apply/actions";
import { useApplicationForm } from "./use-application-form";

const COOLDOWN_SECONDS = 60;

/** Step 3 of the partner application: confirm the email with the 6-digit code so the account can sign in. */
export function VerifyStep() {
  const router = useRouter();
  const { draft, clear } = useApplicationForm();
  const [code, setCode] = useState("");
  const [formError, setFormError] = useState<string | undefined>();
  const [notice, setNotice] = useState<string | undefined>();
  const [wait, setWait] = useState(COOLDOWN_SECONDS);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    if (wait <= 0) return;
    const timer = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!/^\d{6}$/.test(code.trim())) return setFormError("Enter the 6-digit code from your email.");
    setFormError(undefined);
    startTransition(async () => {
      const res = await verifyApplicationEmail(code.trim());
      if (!res.ok) return setFormError(res.error);
      clear();
      router.push("/apply/submitted");
    });
  }

  function resend() {
    setFormError(undefined);
    setNotice(undefined);
    startTransition(async () => {
      const res = await resendApplicationCode(draft.contactEmail);
      if (!res.ok) return setFormError(res.error);
      setNotice("A new code is on its way.");
      setWait(COOLDOWN_SECONDS);
    });
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-6">
      <AuthHead
        title="Confirm your email"
        subtitle={`Step 3 of 3 · enter the 6-digit code we sent to ${draft.contactEmail || "your email"}.`}
      />
      <AuthField label="Verification code" icon={Mail} value={code} onChange={(v) => setCode(v.replace(/\D/g, "").slice(0, 6))} autoComplete="one-time-code" placeholder="123456" />
      {formError && (
        <p role="alert" className="text-[13px] leading-4 text-error-ink">
          {formError}
        </p>
      )}
      {notice && <p className="text-[13px] leading-4 text-ink-tertiary">{notice}</p>}
      <AuthSubmit pending={pending}>Confirm email</AuthSubmit>
      <button
        type="button"
        onClick={resend}
        disabled={wait > 0 || pending}
        className="text-center text-[14px] font-semibold text-brand disabled:text-ink-tertiary"
      >
        {wait > 0 ? `Resend code in ${wait}s` : "Resend code"}
      </button>
    </form>
  );
}
