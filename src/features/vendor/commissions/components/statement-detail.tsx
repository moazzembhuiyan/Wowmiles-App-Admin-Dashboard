"use client";

import { Download, MessageCircleQuestion } from "lucide-react";
import { useState } from "react";
import { Button, ConfirmModal, FormFrame, LinkButton, SplitLayout, useToast } from "@/components/ui";
import { formatEuro } from "../data/numbers";
import type { Statement } from "../data/statements";
import { StatementLines } from "./statement-lines";
import { StatementSide } from "./statement-side";
import { StatementSummary } from "./statement-summary";

export function StatementDetail({ statement }: { statement: Statement }) {
  const [status, setStatus] = useState(statement.status);
  const [confirmingPay, setConfirmingPay] = useState(false);
  const { toast, show } = useToast();
  const amount = formatEuro(statement.commission);

  const pay = () => {
    setStatus("paid");
    setConfirmingPay(false);
    show(`Payment of ${amount} recorded for ${statement.reference}`);
  };

  return (
    <FormFrame
      actions={
        <>
          <Button onClick={() => show(`Statement ${statement.reference} downloaded`)}>
            <Download size={16} />
            Download PDF
          </Button>
          {status === "running" ? (
            <Button disabled title="You can raise a query once the period closes">
              <MessageCircleQuestion size={16} />
              Raise a query
            </Button>
          ) : (
            <LinkButton variant="secondary" href={`/vendor/commissions/${statement.id}/query`}>
              <MessageCircleQuestion size={16} />
              Raise a query
            </LinkButton>
          )}
          {status === "due" && (
            <Button variant="primary" onClick={() => setConfirmingPay(true)}>
              Pay {amount}
            </Button>
          )}
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <StatementSummary statement={statement} paid={status === "paid"} />
        <SplitLayout aside={<StatementSide statement={statement} status={status} />}>
          <StatementLines statement={statement} />
        </SplitLayout>
      </div>

      <ConfirmModal
        open={confirmingPay}
        title={`Pay ${amount}?`}
        body={`This settles statement ${statement.reference} in full. A payment cannot be recalled once it is sent.`}
        confirmLabel={`Pay ${amount}`}
        onConfirm={pay}
        onCancel={() => setConfirmingPay(false)}
      />
      {toast}
    </FormFrame>
  );
}
