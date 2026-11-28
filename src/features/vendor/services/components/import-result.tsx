import { CircleCheck } from "lucide-react";
import { Button, Card, DetailRow, LinkButton } from "@/components/ui";
import type { ImportSummary } from "../data/import-sheet";

/** Outcome of a confirmed import; new services go to Beverly for review. */
export function ImportResult({
  summary,
  onAnother,
}: {
  summary: ImportSummary;
  onAnother: () => void;
}) {
  return (
    <Card className="mx-auto w-full max-w-[640px] p-7">
      <div className="flex size-[52px] items-center justify-center rounded-2xl bg-success-subtle text-success">
        <CircleCheck size={24} />
      </div>
      <h2 className="mt-5 text-[22px] font-bold leading-8 tracking-[-0.4px] text-ink">Import finished</h2>
      <p className="mt-2 text-[16px] leading-6 text-ink-tertiary">
        New services are in Pending review until Beverly approves them. Updated services keep their current status.
      </p>
      <div className="mt-4">
        <DetailRow label="Services created" value={summary.created} />
        <DetailRow label="Services updated" value={summary.updated} />
        <DetailRow label="Rows skipped" sub="Fix these in the file and import again" value={summary.skipped} />
      </div>
      <div className="mt-6 flex gap-3 [&>*]:flex-1">
        <Button size="lg" onClick={onAnother}>
          Import another file
        </Button>
        <LinkButton size="lg" href="/vendor/services">
          View services
        </LinkButton>
      </div>
    </Card>
  );
}
