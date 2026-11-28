"use client";

import { useState } from "react";
import { Field, FileInput, FormCard } from "@/components/ui";
import { LOGO_RULES, type CompanyCardProps } from "@/features/vendor/profile/data/company";
import { validateUpload } from "@/lib/validate-upload";

/** Logo shown in the agent directory. Replacing it is a draft change until the profile is saved. */
export function LogoCard({ form, onChange }: Pick<CompanyCardProps, "form" | "onChange">) {
  const [error, setError] = useState<string | undefined>();

  const select = async (file: File) => {
    const problem = validateUpload(file, LOGO_RULES);
    setError(problem);
    if (problem) return;
    try {
      const body = new FormData();
      body.set("file", file);
      const res = await fetch("/vendor/profile/upload?kind=logo", { method: "POST", body });
      const json = (await res.json().catch(() => null)) as { url?: string; error?: string } | null;
      if (!res.ok || !json?.url) setError(json?.error ?? "The upload failed. Try again.");
      else onChange("logo", { name: file.name, size: file.size, url: json.url });
    } catch {
      setError("The upload failed. Try again.");
    }
  };

  return (
    <FormCard title="Logo" subtitle="Shown in the agent directory">
      <Field label="Current file" group error={error} hint="SVG or PNG, up to 2 MB. Click the file to replace it.">
        <FileInput
          value={form.logo}
          accept={LOGO_RULES.types.join(",")}
          size="md"
          invalid={!!error}
          onSelect={select}
        />
      </Field>
    </FormCard>
  );
}
