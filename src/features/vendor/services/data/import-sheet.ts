import { SERVICE_TYPES, services } from "./services";

export const MAX_FILE_BYTES = 1024 * 1024;
export const REQUIRED_COLUMNS = ["Service name", "Reference code", "Type", "Destinations"] as const;
export const TEMPLATE_FILENAME = "wowmiles-services-template.csv";
export const TEMPLATE_CSV = [
  REQUIRED_COLUMNS.join(","),
  "Economy Saver,EK-ECO-SV,Flight,All 140",
  "Chauffeur transfer,EK-CHF,Add-on,Hub cities",
].join("\n");

export type RowOutcome = "new" | "update" | "fix";

export type ImportRow = {
  line: number;
  name: string;
  code: string;
  type: string;
  destinations: string;
  outcome: RowOutcome;
  /** Why the row cannot be imported; set when `outcome` is "fix". */
  issue?: string;
};

export type ParsedSheet = { ok: true; rows: ImportRow[] } | { ok: false; error: string };

/** Splits CSV text into records, honouring quoted fields, escaped quotes and CRLF. */
export function parseCsv(text: string): string[][] {
  const records: string[][] = [];
  let record: string[] = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") {
      record.push(field);
      field = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      record.push(field);
      records.push(record);
      record = [];
      field = "";
    } else field += ch;
  }
  if (field || record.length > 0) records.push([...record, field]);
  return records.filter((r) => r.some((cell) => cell.trim()));
}

/** Rejects files the importer cannot read at all, before any parsing. */
export function checkFile(file: File): string | null {
  if (!/\.csv$/i.test(file.name)) return "That file is not a CSV. Export your sheet as .csv and try again.";
  if (file.size === 0) return "That file is empty.";
  if (file.size > MAX_FILE_BYTES) return "That file is over 1 MB. Split it into smaller sheets.";
  return null;
}

function rowIssue(
  row: Pick<ImportRow, "name" | "code" | "type" | "destinations">,
  seenCodes: Set<string>,
): string | undefined {
  if (!row.name) return "missing service name";
  if (!row.code) return "missing reference code";
  if (seenCodes.has(row.code.toLowerCase())) return "duplicate reference code in this file";
  if (!SERVICE_TYPES.some((t) => t.toLowerCase() === row.type.toLowerCase())) return "type must be Flight, Add-on or Contract";
  if (!row.destinations) return "missing destination column";
  return undefined;
}

export function parseSheet(text: string): ParsedSheet {
  const [header, ...body] = parseCsv(text.replace(/^\uFEFF/, ""));
  if (!header) return { ok: false, error: "That file has no rows." };

  const names = header.map((h) => h.trim().toLowerCase());
  const index = REQUIRED_COLUMNS.map((c) => names.indexOf(c.toLowerCase()));
  const missing = REQUIRED_COLUMNS.filter((_, i) => index[i] === -1);
  if (missing.length > 0) return { ok: false, error: `Missing column: ${missing.join(", ")}.` };
  if (body.length === 0) return { ok: false, error: "That file has a header but no services." };

  const existing = new Set(services.map((s) => s.code.toLowerCase()));
  const seen = new Set<string>();
  const rows = body.map((cells, i): ImportRow => {
    const [name, code, type, destinations] = index.map((col) => (cells[col] ?? "").trim());
    const key = code.toLowerCase();
    const issue = rowIssue({ name, code, type, destinations }, seen);
    if (code) seen.add(key);
    return {
      line: i + 2,
      name,
      code,
      type,
      destinations,
      outcome: issue ? "fix" : existing.has(key) ? "update" : "new",
      issue,
    };
  });
  return { ok: true, rows };
}

export type ImportSummary = { created: number; updated: number; skipped: number };

export function summarize(rows: ImportRow[]): ImportSummary {
  const count = (outcome: RowOutcome) => rows.filter((r) => r.outcome === outcome).length;
  return { created: count("new"), updated: count("update"), skipped: count("fix") };
}
