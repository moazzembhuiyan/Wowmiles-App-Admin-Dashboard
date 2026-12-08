import { Callout } from "@/components/ui";

/** Marks a screen that still shows sample data because its endpoints do not exist yet. */
export function SampleDataNote() {
  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 pt-8 md:px-8">
      <Callout tone="info" title="Sample data">
        Sample data: this screen is not on the API yet.
      </Callout>
    </div>
  );
}
