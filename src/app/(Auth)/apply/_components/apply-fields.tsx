"use client";

import { useId, useState } from "react";
import { FileInput, Select } from "@/components/ui";
import type { UploadedFile } from "./application";
import { AuthFieldShell } from "./auth-field";
import { PDF_RULES, validateUpload } from "@/lib/validate-upload";
import { useApplyUpload } from "./use-apply-actions";

type SelectProps = {
  label: string;
  value: string;
  options: string[];
  placeholder: string;
  onChange: (value: string) => void;
  error?: string;
};

/** Auth-styled dropdown with a label and inline error. */
export function ApplySelect({ label, value, options, placeholder, onChange, error }: SelectProps) {
  const id = useId();
  const errorId = `${id}-error`;
  return (
    <AuthFieldShell label={label} htmlFor={id} error={error} errorId={errorId}>
      <Select
        id={id}
        size="lg"
        value={value}
        invalid={!!error}
        aria-describedby={error ? errorId : undefined}
        onChange={(e) => onChange(e.target.value)}
        className={value ? undefined : "text-ink-tertiary"}
      >
        <option value="">{placeholder}</option>
        {options.map((o) => (
          <option key={o} value={o} className="text-ink">
            {o}
          </option>
        ))}
      </Select>
    </AuthFieldShell>
  );
}

type PdfProps = {
  label: string;
  value: UploadedFile | null;
  /** Receives the file to keep, or null when it was removed. */
  onChange: (file: UploadedFile | null) => void;
  error?: string;
  onError: (message: string | undefined) => void;
};

/** PDF picker: rejects other formats and files over the size limit before accepting them. */
export function ApplyPdfField({ label, value, onChange, error, onError }: PdfProps) {
  const id = useId();
  const errorId = `${id}-error`;

  const [busy, setBusy] = useState(false);
  const upload = useApplyUpload();

  /** Uploads the PDF right away; only its name, size and private url are kept. */
  const select = async (file: File) => {
    const problem = validateUpload(file, PDF_RULES);
    onError(problem);
    if (problem) return;
    setBusy(true);
    try {
      const res = await upload(file);
      if ("error" in res) onError(res.error);
      else onChange({ name: file.name, size: file.size, url: res.url });
    } catch {
      onError("The upload failed. Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthFieldShell label={label} htmlFor={id} error={error} errorId={errorId}>
      <FileInput
        id={id}
        value={value}
        accept="application/pdf"
        placeholder={busy ? "Uploading..." : "Upload a PDF"}
        invalid={!!error}
        describedBy={error ? errorId : undefined}
        onSelect={select}
        onClear={() => {
          onChange(null);
          onError(undefined);
        }}
      />
    </AuthFieldShell>
  );
}
