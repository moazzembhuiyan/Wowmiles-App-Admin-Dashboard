import { Callout, Card, DetailRow } from "@/components/ui";
import { OPTIONAL_COLUMNS, REQUIRED_COLUMNS } from "../data/import-sheet";

const HINTS = ["Required", "Required · must be unique", "Flight, Add-on or Contract", "Required"];

/** Column guide and notes shown beside the upload. `problems` is the count of rows that will be skipped. */
export function ImportAside({ problems }: { problems: number }) {
  return (
    <>
      <Card className="p-5">
        <h2 className="text-[20px] font-semibold leading-7 tracking-[-0.2px] text-ink">Your file needs</h2>
        <div className="mt-2">
          {REQUIRED_COLUMNS.map((column, i) => (
            <DetailRow key={column} label={column} sub={HINTS[i]} value="Required" valueClassName="font-normal" />
          ))}
          {OPTIONAL_COLUMNS.map((column) => (
            <DetailRow key={column} label={column} sub={column === "destinations" ? "Separate with |" : "Optional"} value="Optional" valueClassName="font-normal" />
          ))}
        </div>
      </Card>
      {problems > 0 && (
        <Callout tone="warning" title={`${problems} ${problems === 1 ? "row needs" : "rows need"} a fix`}>
          Rows with problems are skipped. Fix them in the file and upload again, or add that service by hand.
        </Callout>
      )}
      <Callout tone="info" title="Rates are not in the file">
        Commission rates come from your contract, not from the sheet. Any rate column is ignored.
      </Callout>
    </>
  );
}
