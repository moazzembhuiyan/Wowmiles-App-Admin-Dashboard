export type AuditCategory = "Loyalty" | "Finance" | "Accounts";
export type ChangeTone = "success" | "neutral" | "error";

export type AuditEntry = {
  id: string;
  category: AuditCategory;
  when: string;
  whenLong: string;
  who: string;
  whoRole: string;
  action: string;
  record: string;
  recordLong: string;
  change: string;
  tone: ChangeTone;
  before?: { value: string; note: string };
  after?: { value: string; note: string };
  reason: string;
  appliesFrom: string;
  reference: string;
  note?: { title: string; body: string };
};

export const defaultAuditNote = {
  title: "This cannot be edited",
  body: "Audit entries are written once and never changed or deleted. If a figure is wrong, make a new change and it appears as its own entry.",
};
