"use client";

import { Mail, Phone } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { AuthField } from "@/features/auth/components/auth-field";
import { AuthHead, AuthSubmit, AuthTextLink } from "@/features/auth/components/auth-parts";
import { startApplication } from "@/features/vendor/apply/actions";
import { COUNTRIES } from "@/features/vendor/apply/data/application";
import { validateCompany } from "@/features/vendor/apply/data/validation";
import { ApplySelect } from "./apply-fields";
import { useApplicationForm } from "./use-application-form";

/** Step 1 of the partner application: who the company is. */
export function CompanyStep() {
  const router = useRouter();
  const { draft, errors, setErrors, change } = useApplicationForm();
  const [password, setPassword] = useState("");
  const [formError, setFormError] = useState<string | undefined>();
  const [pending, startTransition] = useTransition();

  function submit(e: FormEvent) {
    e.preventDefault();
    const next = validateCompany(draft);
    setErrors(next);
    if (password.length < 8) return setFormError("Choose a password of at least 8 characters.");
    setFormError(undefined);
    if (Object.keys(next).length > 0) return;
    startTransition(async () => {
      const res = await startApplication({ contactName: draft.contactName, contactEmail: draft.contactEmail, contactPhone: draft.contactPhone, password });
      if (res.ok) router.push("/apply/documents");
      else setFormError(res.error);
    });
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-6">
      <AuthHead title="Apply to join" subtitle="Step 1 of 3 · tell us about the company." />
      <AuthField
        label="Legal company name"
        value={draft.legalName}
        onChange={(legalName) => change({ legalName })}
        autoComplete="organization"
        error={errors.legalName}
      />
      <AuthField
        label="Your name"
        value={draft.contactName}
        onChange={(contactName) => change({ contactName })}
        autoComplete="name"
        error={errors.contactName}
      />
      <AuthField
        label="Trading name"
        value={draft.tradingName}
        onChange={(tradingName) => change({ tradingName })}
        error={errors.tradingName}
      />
      <ApplySelect
        label="Country"
        value={draft.country}
        options={COUNTRIES}
        placeholder="Select a country"
        onChange={(country) => change({ country })}
        error={errors.country}
      />
      <AuthField
        label="Contact email"
        type="email"
        icon={Mail}
        value={draft.contactEmail}
        onChange={(contactEmail) => change({ contactEmail })}
        autoComplete="email"
        error={errors.contactEmail}
      />
      <AuthField
        label="Phone (optional)"
        icon={Phone}
        value={draft.contactPhone}
        onChange={(contactPhone) => change({ contactPhone })}
        autoComplete="tel"
        placeholder="971501234567"
        error={errors.contactPhone}
      />
      <AuthField
        label="Password"
        type="password"
        value={password}
        onChange={setPassword}
        autoComplete="new-password"
      />
      {formError && (
        <p role="alert" className="text-[13px] leading-4 text-error-ink">
          {formError}
        </p>
      )}
      <AuthSubmit pending={pending}>Continue</AuthSubmit>
      <p className="text-center text-[13px] text-ink-tertiary">By continuing you accept the WowMiles terms.</p>
      <AuthTextLink href="/login">Already listed? Sign in</AuthTextLink>
    </form>
  );
}
