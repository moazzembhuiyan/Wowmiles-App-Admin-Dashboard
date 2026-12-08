import { Tag } from "antd";
import { humanize } from "@/utils/format";

const COLOR: Record<string, string> = {
  // positive
  active: "success",
  approved: "success",
  confirmed: "success",
  completed: "success",
  published: "success",
  verified: "success",
  paid: "success",
  fulfilled: "success",
  resolved: "success",
  sent: "success",
  live: "success",
  // waiting
  pending: "warning",
  pending_review: "warning",
  awaiting: "warning",
  awaiting_supplier: "warning",
  submitted: "warning",
  in_review: "warning",
  scheduled: "processing",
  open: "processing",
  draft: "default",
  paused: "default",
  archived: "default",
  closed: "default",
  ended: "default",
  // negative
  overdue: "error",
  rejected: "error",
  declined: "error",
  suspended: "error",
  cancelled: "error",
  canceled: "error",
  disputed: "error",
  failed: "error",
  expired: "error",
};

/** Status from the API as a coloured tag. Unknown statuses fall back to grey. */
export default function StatusTag({ status, label }: { status?: string | null; label?: string }) {
  if (!status) return <span className="text-ink-tertiary">—</span>;
  return (
    <Tag color={COLOR[status.toLowerCase()] ?? "default"} className="!m-0">
      {label ?? humanize(status)}
    </Tag>
  );
}
