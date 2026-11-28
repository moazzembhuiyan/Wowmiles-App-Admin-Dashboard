"use client";

import { useState } from "react";
import { Button, Field, FileInput, Input, Modal, ModalActions, ModalTitle, SelectField, type FileMeta } from "@/components/ui";
import { DOCUMENT_TYPES, type VendorDocument } from "@/features/vendor/profile/data/documents";
import { PDF_RULES, validateUpload } from "@/lib/validate-upload";

export type DocumentUpload = { type: string; file: FileMeta; expires: string; url: string };

type Props = {
  /** The document being replaced; its type is fixed. Omit to upload a new document. */
  replacing?: VendorDocument | null;
  onClose: () => void;
  onSubmit: (upload: DocumentUpload) => Promise<string | undefined>;
};

/** Upload or replace a document. Mount it only while open so its fields reset each time. */
export function UploadDocumentDialog({ replacing, onClose, onSubmit }: Props) {
  const [type, setType] = useState(replacing?.type ?? "");
  const [file, setFile] = useState<FileMeta | null>(null);
  const [picked, setPicked] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [expires, setExpires] = useState("");
  const [errors, setErrors] = useState<{ type?: string; file?: string }>({});

  const pick = (next: File) => {
    const problem = validateUpload(next, PDF_RULES);
    setErrors((e) => ({ ...e, file: problem }));
    if (!problem) {
      setFile({ name: next.name, size: next.size });
      setPicked(next);
    }
  };

  const submit = async () => {
    const next = {
      type: type ? undefined : "Choose the document type",
      file: file ? undefined : errors.file ?? "Choose a PDF to upload",
    };
    setErrors(next);
    if (next.type || next.file || !file || !picked) return;
    setBusy(true);
    try {
      const body = new FormData();
      body.set("file", picked);
      const res = await fetch("/vendor/profile/upload?kind=document", { method: "POST", body });
      const json = (await res.json().catch(() => null)) as { url?: string; error?: string } | null;
      if (!res.ok || !json?.url) return setErrors((e) => ({ ...e, file: json?.error ?? "The upload failed. Try again." }));
      const error = await onSubmit({ type, file, expires, url: json.url });
      if (error) setErrors((e) => ({ ...e, file: error }));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal onClose={onClose} width={480}>
      <ModalTitle>{replacing ? `Replace ${replacing.type}` : "Upload document"}</ModalTitle>
      <p className="mt-2 text-[15px] leading-6 text-ink-tertiary">
        Beverly checks every file by hand. {replacing ? "The new file replaces the current one." : "It shows as pending until then."}
      </p>
      <div className="mt-5 flex flex-col gap-4">
        {!replacing && (
          <SelectField
            label="Document type"
            value={type}
            error={errors.type}
            options={[{ value: "", label: "Select a type" }, ...DOCUMENT_TYPES]}
            onChange={(e) => {
              setType(e.target.value);
              setErrors((x) => ({ ...x, type: undefined }));
            }}
          />
        )}
        <Field label="File" group error={errors.file} hint="PDF, up to 5 MB">
          <FileInput
            value={file}
            accept="application/pdf"
            size="md"
            placeholder="Choose a PDF"
            invalid={!!errors.file}
            onSelect={pick}
            onClear={() => {
              setFile(null);
              setPicked(null);
            }}
          />
        </Field>
        <Field label="Expiry date (optional)" hint="Leave empty if the document does not expire">
          <Input type="date" value={expires} onChange={(e) => setExpires(e.target.value)} />
        </Field>
      </div>
      <ModalActions>
        <Button size="lg" onClick={onClose}>
          Cancel
        </Button>
        <Button size="lg" variant="primary" disabled={busy} onClick={submit}>
          {replacing ? "Replace file" : "Upload"}
        </Button>
      </ModalActions>
    </Modal>
  );
}
