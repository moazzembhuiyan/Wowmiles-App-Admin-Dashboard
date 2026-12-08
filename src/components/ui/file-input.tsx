"use client";

import { FileText, Upload, X } from "lucide-react";
import type { ChangeEvent } from "react";
import { cn } from "@/lib/cn";
import { formatFileSize } from "@/lib/validate-upload";
import { controlClass, type ControlSize } from "./input";

export type FileMeta = { name: string; size: number };

type FileInputProps = {
  id?: string;
  /** Currently attached file, if any. */
  value: FileMeta | null;
  /** Called with the picked file. Validate it and store its name and size. */
  onSelect: (file: File) => void;
  /** When set, a remove button is shown next to an attached file. */
  onClear?: () => void;
  accept?: string;
  placeholder?: string;
  size?: ControlSize;
  invalid?: boolean;
  describedBy?: string;
};

/** File picker styled like `Input`: shows the chosen file's name and size, or a placeholder. */
export function FileInput({
  id,
  value,
  onSelect,
  onClear,
  accept,
  placeholder = "Choose a file",
  size = "lg",
  invalid,
  describedBy,
}: FileInputProps) {
  const pick = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // lets the same file be picked again after a failed validation
    if (file) onSelect(file);
  };

  return (
    <div className="flex items-center gap-2">
      <label
        className={cn(
          controlClass({ size, invalid }),
          "flex min-w-0 flex-1 cursor-pointer items-center gap-3 focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/15",
        )}
      >
        <input
          id={id}
          type="file"
          accept={accept}
          onChange={pick}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          className="sr-only"
        />
        {value ? <FileText size={18} className="shrink-0 text-ink-tertiary" /> : <Upload size={18} className="shrink-0 text-ink-tertiary" />}
        <span className={cn("min-w-0 flex-1 truncate", !value && "text-ink-tertiary")}>{value ? value.name : placeholder}</span>
        {value && <span className="shrink-0 text-[13px] text-ink-tertiary">{formatFileSize(value.size)}</span>}
      </label>
      {value && onClear && (
        <button
          type="button"
          aria-label={`Remove ${value.name}`}
          onClick={onClear}
          className={cn(
            "flex shrink-0 items-center justify-center rounded-xl border border-hairline text-ink-tertiary hover:bg-surface-alt hover:text-error-ink",
            size === "lg" ? "size-[54px]" : "size-[42px]",
          )}
        >
          <X size={18} />
        </button>
      )}
    </div>
  );
}
