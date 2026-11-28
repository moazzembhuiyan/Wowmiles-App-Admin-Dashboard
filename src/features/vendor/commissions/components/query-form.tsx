"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  BackLink,
  Button,
  Callout,
  ConfirmModal,
  Field,
  FormCard,
  FormFrame,
  Input,
  RowsCard,
  SelectField,
  SplitLayout,
  SuccessModal,
  Textarea,
  type FileMeta,
} from "@/components/ui";
import { useUnsavedWarning } from "@/lib/use-unsaved-warning";
import { QUERY_PROBLEMS, queryLineOptions } from "../data/query";
import type { Statement } from "../data/statements";
import { EvidenceField } from "./evidence-field";

const NEXT_STEPS = [
  { label: "1. Beverly reviews", sub: "Usually within 3 working days" },
  { label: "2. You both agree the figure", sub: "You will see the query in Support" },
  { label: "3. Correction is posted", sub: "As a reversal on the next statement" },
];

const AMOUNT_PATTERN = /^€?\s?[\d,]+(\.\d+)?$/;

type Errors = { line?: string; problem?: string; amount?: string; details?: string };

export function QueryForm({ statement }: { statement: Statement }) {
  const router = useRouter();
  const lines = queryLineOptions(statement);
  const [line, setLine] = useState("");
  const [problem, setProblem] = useState("");
  const [booking, setBooking] = useState("");
  const [expected, setExpected] = useState("");
  const [details, setDetails] = useState("");
  const [file, setFile] = useState<FileMeta | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);
  const [confirmingCancel, setConfirmingCancel] = useState(false);

  const statementHref = `/vendor/commissions/${statement.id}`;
  const dirty = !sent && Boolean(line || problem || booking || expected || details || file);
  useUnsavedWarning(dirty);

  const submit = () => {
    const found: Errors = {};
    if (!line) found.line = "Pick the line you are querying.";
    if (!problem) found.problem = "Say what is wrong.";
    if (expected.trim() && !AMOUNT_PATTERN.test(expected.trim())) found.amount = "Enter a number, for example 1,104.";
    if (details.trim().length < 10) found.details = "Tell Beverly what the correct figure is and why.";
    setErrors(found);
    if (Object.keys(found).length === 0) setSent(true);
  };

  const cancel = () => (dirty ? setConfirmingCancel(true) : router.push(statementHref));

  return (
    <FormFrame
      actions={
        <>
          <Button onClick={cancel}>Cancel</Button>
          <Button variant="primary" onClick={submit}>
            Send query
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <BackLink href={statementHref}>Back to statement</BackLink>
        <SplitLayout
          aside={
            <>
              <RowsCard title="What happens next" rows={NEXT_STEPS} />
              <Callout tone="warning" title="Pay the rest on time">
                A query on one line does not pause the rest of the statement. Pay the undisputed amount by the due date.
              </Callout>
              <Callout tone="info" title="Miles are not clawed back">
                Agents keep miles already issued. A correction changes what you owe, not what they hold.
              </Callout>
            </>
          }
        >
          <FormCard title="What is wrong">
            <SelectField
              label="Line on the statement"
              size="lg"
              options={lines}
              value={line}
              error={errors.line}
              onChange={(e) => setLine(e.target.value)}
            />
            <SelectField
              label="Problem"
              size="lg"
              options={QUERY_PROBLEMS}
              value={problem}
              error={errors.problem}
              onChange={(e) => setProblem(e.target.value)}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Booking reference (optional)">
                <Input size="lg" placeholder="WM-47812" value={booking} onChange={(e) => setBooking(e.target.value)} />
              </Field>
              <Field label="Amount you expected (optional)" error={errors.amount}>
                <Input
                  size="lg"
                  inputMode="decimal"
                  placeholder="€1,104"
                  value={expected}
                  invalid={!!errors.amount}
                  onChange={(e) => setExpected(e.target.value)}
                />
              </Field>
            </div>
            <Field label="What happened" error={errors.details}>
              <Textarea
                placeholder="Tell Beverly what the correct figure is and why."
                value={details}
                invalid={!!errors.details}
                onChange={(e) => setDetails(e.target.value)}
              />
            </Field>
          </FormCard>
          <FormCard title="Evidence" subtitle="A booking confirmation or report helps Beverly close this faster">
            <EvidenceField value={file} onChange={setFile} />
          </FormCard>
        </SplitLayout>
      </div>

      <ConfirmModal
        open={confirmingCancel}
        title="Discard this query?"
        body="What you entered will be lost."
        confirmLabel="Discard"
        cancelLabel="Keep editing"
        danger
        onConfirm={() => router.push(statementHref)}
        onCancel={() => setConfirmingCancel(false)}
      />
      <SuccessModal
        open={sent}
        title="Query sent to Beverly"
        body={`We will review your query on ${statement.reference}. You can follow it in Support.`}
        secondary="Open Support"
        onSecondary={() => router.push("/vendor/support")}
        onDone={() => router.push(statementHref)}
      />
    </FormFrame>
  );
}
