import { Callout } from "@/components/ui";

/** Shown on screens that run on local sample data because their backend does not exist yet. */
export function SampleDataNote() {
  return (
    <Callout tone="info" title="Sample data">
      This screen is not on the API yet.
    </Callout>
  );
}
