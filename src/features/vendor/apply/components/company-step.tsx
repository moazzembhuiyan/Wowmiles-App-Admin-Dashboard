"use client";

import { Mail } from "lucide-react";
import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { AuthField } from "@/features/auth/components/auth-field";
import { AuthHead, AuthSubmit, AuthTextLink } from "@/features/auth/components/auth-parts";
import { COUNTRIES } from "@/features/vendor/apply/data/application";
import { validateCompany } from "@/features/vendor/apply/data/validation";
import { ApplySelect } from "./apply-fields";
import { useApplicationForm } from "./use-application-form";

/** Step 1 of the partner application: who the company is. */
export function CompanyStep() {
  const router = useRouter();
  const { draft, errors, setErrors, change } = useApplicationForm();

  function submit(e: FormEvent) {
    e.preventDefault();
    const next = validateCompany(draft);
    setErrors(next);
    if (Object.keys(next).length === 0) router.push("/apply/documents");
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-6">
      <AuthHead title="Apply to join" subtitle="Step 1 of 2 · tell us about the company." />
      <AuthField
        label="Legal company name"
        value={draft.legalName}
        onChange={(legalName) => change({ legalName })}
        autoComplete="organization"
        error={errors.legalName}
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
      <AuthSubmit>Continue</AuthSubmit>
      <AuthTextLink href="/login">Already listed? Sign in</AuthTextLink>
    </form>
  );
}
