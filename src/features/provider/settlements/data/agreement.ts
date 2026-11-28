export type TermRow = { label: string; sub: string; value: string };

export type TermGroup = { title: string; subtitle?: string; rows: TermRow[] };

export const termGroups: TermGroup[] = [
  {
    title: "Your terms",
    subtitle: "Agreed with Beverly — only they can change these",
    rows: [
      { label: "Model", sub: "No annual fee", value: "Commission agreement" },
      { label: "Beverly commission", sub: "On the gross value of each fulfilled experience", value: "11%" },
      { label: "Commission base", sub: "Not the miles price", value: "Gross settlement value" },
      { label: "Settlement", sub: "Run on the last day of the month", value: "Monthly" },
      { label: "Payment terms", sub: "From the settlement date", value: "30 days" },
    ],
  },
  {
    title: "Cancellations",
    subtitle: "Who carries the cost",
    rows: [
      { label: "Agent cancels in time", sub: "Miles go back, nothing settles", value: "No charge" },
      { label: "Agent cancels late", sub: "Inside your 48-hour window", value: "You keep 50%" },
      { label: "You cancel", sub: "Agent’s miles are returned in full", value: "Nothing settles" },
    ],
  },
];

export const contractGroup: TermGroup = {
  title: "Contract",
  rows: [
    { label: "Signed", sub: "by Layla Haddad", value: "14 Feb 2026" },
    { label: "Version", sub: "Terms snapshot on every order", value: "v2" },
    { label: "Renews", sub: "Rolling", value: "14 Feb 2027" },
  ],
};
