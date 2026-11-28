"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { AuthField } from "@/features/auth/components/auth-field";
import { AuthHead, AuthSubmit, AuthTextLink } from "@/features/auth/components/auth-parts";
import { submitApplication } from "@/features/vendor/apply/actions";
import { validateCompany, validateDocuments } from "@/features/vendor/apply/data/validation";
import { ApplyPdfField, ApplySelect } from "./apply-fields";
import { useApplicationForm } from "./use-application-form";

/** Step 2 of the partner application: category, registration and proof of trading. */
export function DocumentsStep({ categories }: { categories: string[] }) {
  const router = useRouter();
  const { draft, errors, setErrors, change, setError } = useApplicationForm();
  const [formError, setFormError] = useState<string | undefined>();
  const [pending, startTransition] = useTransition();

  function submit(e: FormEvent) {
    e.preventDefault();
    // Opened directly or after a cleared session: send the applicant back to fill in step 1.
    if (Object.keys(validateCompany(draft)).length > 0) return router.push("/apply");
    const next = validateDocuments(draft);
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    setFormError(undefined);
    startTransition(async () => {
      const res = await submitApplication(draft);
      if (!res.ok) return setFormError(res.error);
      router.push("/apply/verify");
    });
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-6">
      <AuthHead title="Apply to join" subtitle="Step 2 of 3 · category and proof of trading." />
      <ApplySelect
        label="Supplier category"
        value={draft.category}
        options={categories}
        placeholder="Select a category"
        onChange={(category) => change({ category })}
        error={errors.category}
      />
      <AuthField
        label="Registration number"
        value={draft.registrationNumber}
        onChange={(registrationNumber) => change({ registrationNumber })}
        error={errors.registrationNumber}
      />
      <ApplyPdfField
        label="Trade licence"
        value={draft.tradeLicence}
        onChange={(tradeLicence) => change({ tradeLicence })}
        error={errors.tradeLicence}
        onError={(message) => setError("tradeLicence", message)}
      />
      <ApplyPdfField
        label="Bank confirmation letter"
        value={draft.bankLetter}
        onChange={(bankLetter) => change({ bankLetter })}
        error={errors.bankLetter}
        onError={(message) => setError("bankLetter", message)}
      />
      {formError && (
        <p role="alert" className="text-[13px] leading-4 text-error-ink">
          {formError}
        </p>
      )}
      <AuthSubmit pending={pending}>Submit application</AuthSubmit>
      <AuthTextLink href="/apply">Back</AuthTextLink>
    </form>
  );
}
