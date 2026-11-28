"use client";

import { useState } from "react";
import { Field, FileInput, type FileMeta } from "@/components/ui";
import { validateUpload, type UploadRules } from "@/lib/validate-upload";

const RULES: UploadRules = {
  types: ["application/pdf", "image/png", "image/jpeg"],
  typeLabel: "a PDF, PNG or JPG",
  maxMb: 5,
};

/** Optional supporting document for a query. Reports the attached file's metadata upward. */
export function EvidenceField({ value, onChange }: { value: FileMeta | null; onChange: (file: FileMeta | null) => void }) {
  const [error, setError] = useState<string>();

  const select = (file: File) => {
    const problem = validateUpload(file, RULES);
    setError(problem);
    if (!problem) onChange({ name: file.name, size: file.size });
  };

  return (
    <Field label="Attached" group error={error}>
      <FileInput
        value={value}
        onSelect={select}
        onClear={() => {
          setError(undefined);
          onChange(null);
        }}
        accept=".pdf,.png,.jpg,.jpeg"
        placeholder="Attach a booking confirmation or report"
        invalid={!!error}
      />
    </Field>
  );
}
