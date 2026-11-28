"use client";

import { useRef, useState, type DragEvent } from "react";
import { FileSpreadsheet, TriangleAlert, Upload } from "lucide-react";
import { Button } from "@/components/ui";
import { cn } from "@/lib/cn";

type Loaded = { name: string; rowCount: number };

type Props = {
  loaded: Loaded | null;
  error: string | null;
  onFile: (file: File) => void;
  onClear: () => void;
};

/** Drag-and-drop target that also opens the file picker; shows the loaded file once chosen. */
export function ImportDropzone({ loaded, error, onFile, onClear }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const pick = () => input.current?.click();
  const drop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) onFile(file);
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={drop}
      className={cn(
        "flex flex-col items-center gap-2 rounded-[18px] border border-dashed px-6 py-10 text-center transition-colors",
        dragging ? "border-brand bg-brand-subtle" : "border-hairline bg-surface",
      )}
    >
      <input
        ref={input}
        type="file"
        accept=".csv,text/csv"
        className="sr-only"
        aria-label="Choose a CSV file"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onFile(file);
          e.target.value = ""; // allow choosing the same file again
        }}
      />
      <div className="flex size-[52px] items-center justify-center rounded-2xl bg-surface-alt text-ink-tertiary">
        {loaded ? <FileSpreadsheet size={24} /> : <Upload size={24} />}
      </div>
      {loaded ? (
        <>
          <p className="break-all text-[20px] font-semibold leading-7 text-ink">{loaded.name}</p>
          <p className="text-[14px] leading-5 text-ink-tertiary">
            {loaded.rowCount} {loaded.rowCount === 1 ? "row" : "rows"} found · uploaded just now
          </p>
          <Button className="mt-2" onClick={onClear}>
            Choose a different file
          </Button>
        </>
      ) : (
        <>
          <p className="text-[20px] font-semibold leading-7 text-ink">Drop your CSV here</p>
          <p className="text-[14px] leading-5 text-ink-tertiary">or pick a file from your computer · up to 512 KB</p>
          {error && (
            <p role="alert" className="mt-1 flex items-center gap-1.5 text-[14px] leading-5 text-error-ink">
              <TriangleAlert size={15} className="shrink-0" />
              {error}
            </p>
          )}
          <Button className="mt-2" onClick={pick}>
            Choose a file
          </Button>
        </>
      )}
    </div>
  );
}
