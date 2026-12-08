export const MAX_FILE_BYTES = 512 * 1024;
export const REQUIRED_COLUMNS = ["name", "code", "type"] as const;
export const OPTIONAL_COLUMNS = ["destinations", "terms", "availableFrom", "availableTo"] as const;
export const TEMPLATE_FILENAME = "wowmiles-services-template.csv";
export const TEMPLATE_CSV = [
  [...REQUIRED_COLUMNS, ...OPTIONAL_COLUMNS].join(","),
  "Economy Saver,EK-ECO-SV,flight,DXB|LHR,No changes or refunds,2026-01-01,2026-12-31",
  "Chauffeur transfer,EK-CHF,add_on,DXB,Book 24 hours ahead,2026-02-01,",
].join("\n");

export type RowOutcome = "new" | "fix";

export type ImportRow = {
  line: number;
  name: string;
  code: string;
  type: string;
  outcome: RowOutcome;
  /** Why the row cannot be imported; set when `outcome` is "fix". */
  issue?: string;
};

export type ImportSummary = { created: number; skipped: number };

/** Rejects files the importer cannot read at all, before any parsing. */
export function checkFile(file: File): string | null {
  if (!/\.csv$/i.test(file.name)) return "That file is not a CSV. Export your sheet as .csv and try again.";
  if (file.size === 0) return "That file is empty.";
  if (file.size > MAX_FILE_BYTES) return "That file is over 512 KB. Split it into smaller sheets.";
  return null;
}
