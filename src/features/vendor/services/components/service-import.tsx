"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Download } from "lucide-react";
import { Button, ConfirmModal, FormFrame, SplitLayout, useToast } from "@/components/ui";
import { useUnsavedWarning } from "@/lib/use-unsaved-warning";
import {
  TEMPLATE_CSV,
  TEMPLATE_FILENAME,
  checkFile,
  parseSheet,
  summarize,
  type ImportRow,
  type ImportSummary,
} from "../data/import-sheet";
import { ImportAside } from "./import-aside";
import { ImportDropzone } from "./import-dropzone";
import { ImportPreview } from "./import-preview";
import { ImportResult } from "./import-result";

type Loaded = { name: string; rows: ImportRow[] };

function downloadTemplate() {
  const url = URL.createObjectURL(new Blob([TEMPLATE_CSV], { type: "text/csv" }));
  const link = Object.assign(document.createElement("a"), { href: url, download: TEMPLATE_FILENAME });
  link.click();
  URL.revokeObjectURL(url);
}

/** Client-side CSV import: pick or drop a file, review what would happen, confirm. Nothing is sent anywhere. */
export function ServiceImport() {
  const router = useRouter();
  const { toast, show } = useToast();
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ImportSummary | null>(null);
  const [leaving, setLeaving] = useState(false);

  useUnsavedWarning(loaded !== null && result === null);

  async function readFile(file: File) {
    const problem = checkFile(file);
    const parsed = problem ? null : parseSheet(await file.text());
    if (parsed?.ok) {
      setError(null);
      setLoaded({ name: file.name, rows: parsed.rows });
    } else {
      setLoaded(null);
      setError(problem ?? (parsed && !parsed.ok ? parsed.error : null));
    }
  }

  const clear = () => {
    setLoaded(null);
    setError(null);
  };

  if (result) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 pb-10 pt-8 md:px-8">
        <ImportResult
          summary={result}
          onAnother={() => {
            setResult(null);
            clear();
          }}
        />
      </div>
    );
  }

  const summary = loaded ? summarize(loaded.rows) : null;
  const importable = summary ? summary.created + summary.updated : 0;

  const actions = (
    <>
      <Button
        onClick={() => {
          downloadTemplate();
          show("Template downloaded");
        }}
      >
        <Download size={16} /> Download template
      </Button>
      <Button onClick={() => (loaded ? setLeaving(true) : router.push("/vendor/services"))}>Cancel</Button>
      <Button variant="primary" disabled={importable === 0} onClick={() => summary && setResult(summary)}>
        {importable > 0 ? `Import ${importable} ${importable === 1 ? "service" : "services"}` : "Import services"}
      </Button>
    </>
  );

  return (
    <>
      <FormFrame actions={actions}>
        <SplitLayout aside={<ImportAside problems={summary?.skipped ?? 0} />}>
          <ImportDropzone
            loaded={loaded && { name: loaded.name, rowCount: loaded.rows.length }}
            error={error}
            onFile={readFile}
            onClear={clear}
          />
          {loaded && <ImportPreview rows={loaded.rows} />}
        </SplitLayout>
      </FormFrame>
      <ConfirmModal
        open={leaving}
        title="Leave without importing?"
        body="Your file has been checked but nothing was created. You will need to upload it again."
        confirmLabel="Leave"
        cancelLabel="Stay"
        danger
        onCancel={() => setLeaving(false)}
        onConfirm={() => router.push("/vendor/services")}
      />
      {toast}
    </>
  );
}
