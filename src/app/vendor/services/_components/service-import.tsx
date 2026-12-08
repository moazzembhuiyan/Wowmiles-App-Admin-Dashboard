"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Download } from "lucide-react";
import { Button, ConfirmModal, FormFrame, SplitLayout, useToast } from "@/components/ui";
import { useUnsavedWarning } from "@/lib/use-unsaved-warning";
import { useServiceActions, type ImportOutcome } from "./actions";
import { TEMPLATE_CSV, TEMPLATE_FILENAME, checkFile, type ImportRow, type ImportSummary } from "./import-sheet";
import { ImportAside } from "./import-aside";
import { ImportDropzone } from "./import-dropzone";
import { ImportPreview } from "./import-preview";
import { ImportResult } from "./import-result";

type Loaded = { name: string; csv: string; rows: ImportRow[]; invalid: number };

function downloadTemplate() {
  const url = URL.createObjectURL(new Blob([TEMPLATE_CSV], { type: "text/csv" }));
  const link = Object.assign(document.createElement("a"), { href: url, download: TEMPLATE_FILENAME });
  link.click();
  URL.revokeObjectURL(url);
}

const toRows = (outcome: ImportOutcome): ImportRow[] =>
  outcome.rows.map((r) => ({
    line: r.line,
    name: r.name,
    code: r.code,
    type: r.type,
    outcome: r.ok ? "new" : "fix",
    issue: r.ok ? undefined : r.errors.join(", ") || "invalid row",
  }));

/** CSV import: pick or drop a file, the backend checks it (dry run), confirm to create the valid rows as drafts. */
export function ServiceImport() {
  const router = useRouter();
  const { toast, show } = useToast();
  const { importServices } = useServiceActions();
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ImportSummary | null>(null);
  const [leaving, setLeaving] = useState(false);
  const [pending, startTransition] = useTransition();

  useUnsavedWarning(loaded !== null && result === null);

  async function readFile(file: File) {
    const problem = checkFile(file);
    if (problem) {
      setLoaded(null);
      return setError(problem);
    }
    const csv = await file.text();
    startTransition(async () => {
      const preview = await importServices(csv, true);
      if (!preview.ok) {
        setLoaded(null);
        return setError(preview.error);
      }
      setError(null);
      setLoaded({ name: file.name, csv, rows: toRows(preview.data), invalid: preview.data.invalid });
    });
  }

  const clear = () => {
    setLoaded(null);
    setError(null);
  };

  function confirmImport() {
    if (!loaded) return;
    startTransition(async () => {
      const done = await importServices(loaded.csv, false);
      if (!done.ok) return show(done.error);
      setResult({ created: done.data.created ?? done.data.valid, skipped: done.data.invalid });
    });
  }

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

  const importable = loaded ? loaded.rows.length - loaded.invalid : 0;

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
      <Button variant="primary" pending={pending} disabled={importable === 0} onClick={confirmImport}>
        {importable > 0 ? `Import ${importable} ${importable === 1 ? "service" : "services"}` : "Import services"}
      </Button>
    </>
  );

  return (
    <>
      <FormFrame actions={actions}>
        <SplitLayout aside={<ImportAside problems={loaded?.invalid ?? 0} />}>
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
