export type AuditCategory = "Loyalty" | "Finance" | "Accounts";
export type ChangeTone = "success" | "neutral" | "error";

export type AuditEntry = {
  id: string;
  category: AuditCategory;
  when: string; // short, e.g. "2 Nov · 14:22"
  whenLong: string; // e.g. "2 November 2026, 11:05"
  who: string;
  whoRole: string;
  action: string;
  record: string;
  recordLong: string;
  change: string;
  tone: ChangeTone;
  /** optional before/after for detail view */
  before?: { value: string; note: string };
  after?: { value: string; note: string };
  reason: string;
  appliesFrom: string;
  reference: string;
  note?: { title: string; body: string };
};

const e = (x: AuditEntry) => x;

export const auditEntries: AuditEntry[] = [
  e({ id: "AUD-2026-11-0418", category: "Loyalty", when: "2 Nov · 14:22", whenLong: "2 November 2026, 14:22", who: "Amira Nasser", whoRole: "Administrator", action: "Approved booking", record: "WM-48210", recordLong: "Booking · WM-48210", change: "+150 miles", tone: "success", before: { value: "0 miles", note: "Booking pending approval" }, after: { value: "+150 miles", note: "Credited to the consultant balance" }, reason: "Documents verified", appliesFrom: "2 November 2026", reference: "AUD-2026-11-0418" }),
  e({ id: "AUD-2026-11-0412", category: "Finance", when: "2 Nov · 11:05", whenLong: "2 November 2026, 11:05", who: "Sara Haddad", whoRole: "Finance", action: "Changed commission rate", record: "Hilton Hotels", recordLong: "Vendor · Hilton Hotels & Resorts", change: "1.5% → 1.75%", tone: "neutral", before: { value: "1.5%", note: "€15 on a €1,000 booking · 150 miles" }, after: { value: "1.75%", note: "€17.50 on a €1,000 booking · 175 miles" }, reason: "Renegotiated 2027 contract", appliesFrom: "1 December 2026", reference: "AUD-2026-11-0412", note: { title: "Miles already issued", body: "Changing a rate never reprices miles that have already been credited. The 150 miles on earlier bookings keep the rate they were earned at." } }),
  e({ id: "AUD-2026-11-0398", category: "Loyalty", when: "1 Nov · 16:40", whenLong: "1 November 2026, 16:40", who: "Amira Nasser", whoRole: "Administrator", action: "Reversed miles", record: "WM-47998", recordLong: "Booking · WM-47998", change: "−320 miles", tone: "error", before: { value: "320 miles", note: "Credited on 12 October" }, after: { value: "0 miles", note: "Reversed after cancellation" }, reason: "Booking cancelled by the traveller", appliesFrom: "1 November 2026", reference: "AUD-2026-11-0398" }),
  e({ id: "AUD-2026-11-0391", category: "Accounts", when: "1 Nov · 09:12", whenLong: "1 November 2026, 09:12", who: "Marco Bellini", whoRole: "Operations", action: "Confirmed attendance", record: "WTM London", recordLong: "Event · WTM London", change: "14 × 500", tone: "success", before: { value: "0 confirmed", note: "14 registered agents" }, after: { value: "14 confirmed", note: "500 miles each · 7,000 total" }, reason: "Check-in list uploaded", appliesFrom: "1 November 2026", reference: "AUD-2026-11-0391" }),
  e({ id: "AUD-2026-10-0377", category: "Finance", when: "31 Oct · 17:55", whenLong: "31 October 2026, 17:55", who: "Sara Haddad", whoRole: "Finance", action: "Marked invoice paid", record: "INV-2026-0402", recordLong: "Invoice · INV-2026-0402", change: "€12,400", tone: "success", before: { value: "Unpaid", note: "Due 31 October" }, after: { value: "Paid", note: "€12,400 received" }, reason: "Bank transfer matched", appliesFrom: "31 October 2026", reference: "AUD-2026-10-0377" }),
  e({ id: "AUD-2026-10-0364", category: "Accounts", when: "30 Oct · 10:30", whenLong: "30 October 2026, 10:30", who: "Amira Nasser", whoRole: "Administrator", action: "Changed status threshold", record: "Gold", recordLong: "Status level · Gold", change: "2,500 → 3,000", tone: "neutral", before: { value: "2,500", note: "points to reach Gold" }, after: { value: "3,000", note: "points to reach Gold" }, reason: "Programme review", appliesFrom: "1 January 2027", reference: "AUD-2026-10-0364" }),
  e({ id: "AUD-2026-10-0352", category: "Loyalty", when: "29 Oct · 15:08", whenLong: "29 October 2026, 15:08", who: "Marco Bellini", whoRole: "Operations", action: "Corrected booking value", record: "WM-47710", recordLong: "Booking · WM-47710", change: "+40 miles", tone: "success", before: { value: "€1,200", note: "120 miles" }, after: { value: "€1,600", note: "160 miles" }, reason: "Supplier invoice corrected", appliesFrom: "29 October 2026", reference: "AUD-2026-10-0352" }),
  e({ id: "AUD-2026-10-0341", category: "Finance", when: "29 Oct · 09:41", whenLong: "29 October 2026, 09:41", who: "Sara Haddad", whoRole: "Finance", action: "Changed reward price", record: "Spa voucher", recordLong: "Reward · Spa voucher", change: "800 → 900", tone: "neutral", before: { value: "800", note: "miles per voucher" }, after: { value: "900", note: "miles per voucher" }, reason: "Supplier price rise", appliesFrom: "1 November 2026", reference: "AUD-2026-10-0341" }),
  e({ id: "AUD-2026-10-0330", category: "Accounts", when: "28 Oct · 16:20", whenLong: "28 October 2026, 16:20", who: "Amira Nasser", whoRole: "Administrator", action: "Suspended consultant", record: "Karim Saleh", recordLong: "Consultant · Karim Saleh", change: "Suspended", tone: "error", before: { value: "Active", note: "Pearl Voyages" }, after: { value: "Suspended", note: "Cannot earn or redeem" }, reason: "Duplicate account", appliesFrom: "28 October 2026", reference: "AUD-2026-10-0330" }),
  e({ id: "AUD-2026-10-0318", category: "Loyalty", when: "28 Oct · 11:02", whenLong: "28 October 2026, 11:02", who: "Marco Bellini", whoRole: "Operations", action: "Approved booking", record: "WM-47655", recordLong: "Booking · WM-47655", change: "+210 miles", tone: "success", before: { value: "0 miles", note: "Booking pending approval" }, after: { value: "+210 miles", note: "Credited to the consultant balance" }, reason: "Documents verified", appliesFrom: "28 October 2026", reference: "AUD-2026-10-0318" }),
  e({ id: "AUD-2026-10-0305", category: "Finance", when: "27 Oct · 14:30", whenLong: "27 October 2026, 14:30", who: "Sara Haddad", whoRole: "Finance", action: "Issued settlement", record: "SET-2026-18", recordLong: "Settlement · SET-2026-18", change: "€8,900", tone: "success", before: { value: "Draft", note: "Awaiting approval" }, after: { value: "Issued", note: "€8,900 to Emirates" }, reason: "Monthly cycle", appliesFrom: "27 October 2026", reference: "AUD-2026-10-0305" }),
  e({ id: "AUD-2026-10-0297", category: "Accounts", when: "27 Oct · 09:15", whenLong: "27 October 2026, 09:15", who: "Tomas Lind", whoRole: "Operations", action: "Verified agency", record: "Atlas Escapes", recordLong: "Agency · Atlas Escapes", change: "Verified", tone: "success", before: { value: "Pending", note: "Awaiting documents" }, after: { value: "Verified", note: "Trade licence checked" }, reason: "Documents received", appliesFrom: "27 October 2026", reference: "AUD-2026-10-0297" }),
  e({ id: "AUD-2026-10-0281", category: "Loyalty", when: "26 Oct · 17:44", whenLong: "26 October 2026, 17:44", who: "Amira Nasser", whoRole: "Administrator", action: "Reversed miles", record: "WM-47501", recordLong: "Booking · WM-47501", change: "−180 miles", tone: "error", before: { value: "180 miles", note: "Credited on 4 October" }, after: { value: "0 miles", note: "Reversed after refund" }, reason: "Refunded by supplier", appliesFrom: "26 October 2026", reference: "AUD-2026-10-0281" }),
  e({ id: "AUD-2026-10-0269", category: "Finance", when: "26 Oct · 10:12", whenLong: "26 October 2026, 10:12", who: "Sara Haddad", whoRole: "Finance", action: "Changed commission rate", record: "MSC Cruises", recordLong: "Vendor · MSC Cruises", change: "0.4% → 0.5%", tone: "neutral", before: { value: "0.4%", note: "€4 on a €1,000 booking · 40 miles" }, after: { value: "0.5%", note: "€5 on a €1,000 booking · 50 miles" }, reason: "Contract renewal", appliesFrom: "1 November 2026", reference: "AUD-2026-10-0269" }),
  e({ id: "AUD-2026-10-0255", category: "Accounts", when: "25 Oct · 13:00", whenLong: "25 October 2026, 13:00", who: "Amira Nasser", whoRole: "Administrator", action: "Invited admin", record: "Nadia Rahman", recordLong: "Team · Nadia Rahman", change: "Read only", tone: "neutral", before: { value: "No access", note: "Not invited" }, after: { value: "Read only", note: "Invite sent" }, reason: "New auditor", appliesFrom: "25 October 2026", reference: "AUD-2026-10-0255" }),
  e({ id: "AUD-2026-10-0240", category: "Loyalty", when: "25 Oct · 09:30", whenLong: "25 October 2026, 09:30", who: "Marco Bellini", whoRole: "Operations", action: "Approved booking", record: "WM-47402", recordLong: "Booking · WM-47402", change: "+95 miles", tone: "success", before: { value: "0 miles", note: "Booking pending approval" }, after: { value: "+95 miles", note: "Credited to the consultant balance" }, reason: "Documents verified", appliesFrom: "25 October 2026", reference: "AUD-2026-10-0240" }),
  e({ id: "AUD-2026-10-0226", category: "Finance", when: "24 Oct · 16:10", whenLong: "24 October 2026, 16:10", who: "Sara Haddad", whoRole: "Finance", action: "Marked invoice paid", record: "INV-2026-0391", recordLong: "Invoice · INV-2026-0391", change: "€6,200", tone: "success", before: { value: "Unpaid", note: "Due 24 October" }, after: { value: "Paid", note: "€6,200 received" }, reason: "Bank transfer matched", appliesFrom: "24 October 2026", reference: "AUD-2026-10-0226" }),
  e({ id: "AUD-2026-10-0212", category: "Accounts", when: "24 Oct · 08:55", whenLong: "24 October 2026, 08:55", who: "Tomas Lind", whoRole: "Operations", action: "Updated agency contact", record: "Gulf Horizon Travel", recordLong: "Agency · Gulf Horizon Travel", change: "Contact", tone: "neutral", before: { value: "Previous contact", note: "j.karam@gulfhorizon.ae" }, after: { value: "New contact", note: "l.farah@gulfhorizon.ae" }, reason: "Agency request", appliesFrom: "24 October 2026", reference: "AUD-2026-10-0212" }),
];

export const auditTotals: Record<"All" | AuditCategory, number> = {
  All: 1284,
  Loyalty: 612,
  Finance: 408,
  Accounts: 264,
};

export function getAuditEntry(id: string) {
  return auditEntries.find((x) => x.id === id);
}

export const defaultAuditNote = {
  title: "This cannot be edited",
  body: "Audit entries are written once and never changed or deleted. If a figure is wrong, make a new change and it appears as its own entry.",
};
