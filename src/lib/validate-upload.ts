export type UploadRules = {
  /** Accepted MIME types, e.g. ["application/pdf"]. */
  types: string[];
  /** Human name of the accepted formats for the error message, e.g. "PDF". */
  typeLabel: string;
  maxMb: number;
};

export const PDF_RULES: UploadRules = { types: ["application/pdf"], typeLabel: "a PDF", maxMb: 5 };

/** Returns an error message when the file breaks `rules`, otherwise undefined. */
export function validateUpload(file: File, rules: UploadRules): string | undefined {
  if (!rules.types.includes(file.type)) return `Upload ${rules.typeLabel} file.`;
  if (file.size > rules.maxMb * 1024 * 1024) return `The file must be ${rules.maxMb} MB or smaller.`;
  if (file.size === 0) return "That file is empty.";
  return undefined;
}

export function formatFileSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
