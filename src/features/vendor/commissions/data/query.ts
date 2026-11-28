import { serviceLines, type Statement } from "./statements";

export const QUERY_PROBLEMS = [
  { value: "", label: "Select a problem" },
  { value: "value", label: "Booking value is wrong" },
  { value: "missing", label: "A booking is missing" },
  { value: "duplicate", label: "Booking counted twice" },
  { value: "rate", label: "Commission rate is wrong" },
  { value: "other", label: "Something else" },
];

/** Lines of a statement that can be queried: each service, or the statement as a whole. */
export function queryLineOptions(statement: Statement) {
  return [
    { value: "", label: "Select a line" },
    ...serviceLines(statement).map((l) => ({ value: l.name, label: `${l.name} · ${l.reservations} reservations` })),
    { value: "whole", label: "The statement as a whole" },
  ];
}
