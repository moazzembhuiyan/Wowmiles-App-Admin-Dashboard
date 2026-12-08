"use client";

import { useState } from "react";
import { Button, Callout, FormFrame, buttonClass, useToast } from "@/components/ui";
import type { AgreementData } from "./data/agreement";
import { useSettlementActions } from "./actions";
import { AskBeverlyDialog } from "./ask-beverly-dialog";
import { TermsCard } from "./terms-card";

export function AgreementView({ agreement }: { agreement: AgreementData | null }) {
  const { toast, show } = useToast();
  const [asking, setAsking] = useState(false);

  const ask = (
    <Button size="lg" variant="primary" onClick={() => setAsking(true)}>
      Ask Beverly a question
    </Button>
  );

  if (!agreement) {
    return (
      <FormFrame actions={ask}>
        <Callout tone="info" title="No agreement yet">
          Beverly has not issued your commercial agreement. Ask them if you are expecting one.
        </Callout>
        {asking && <Dialog onClose={() => setAsking(false)} onDone={show} />}
        {toast}
      </FormFrame>
    );
  }

  return (
    <FormFrame
      actions={
        <>
          {agreement.documentUrl && (
            <a href={agreement.documentUrl} target="_blank" rel="noreferrer" className={buttonClass({ size: "lg" })}>
              Download agreement
            </a>
          )}
          {ask}
        </>
      }
    >
      <div className="flex flex-col items-start gap-5 lg:flex-row">
        <div className="flex w-full min-w-0 flex-col gap-4 lg:flex-1">
          {agreement.termGroups.map((group) => (
            <TermsCard key={group.title} group={group} />
          ))}
        </div>
        <div className="flex w-full flex-col gap-4 lg:w-[340px] lg:shrink-0">
          <TermsCard group={agreement.contractGroup} />
          <Callout tone="info" title="Terms are not self-service">
            You cannot change your rate or switch plan here. Ask Beverly and a new contract version is issued.
          </Callout>
        </div>
      </div>
      {asking && <Dialog onClose={() => setAsking(false)} onDone={show} />}
      {toast}
    </FormFrame>
  );
}

function Dialog({ onClose, onDone }: { onClose: () => void; onDone: (message: string) => void }) {
  const [key] = useState(() => crypto.randomUUID());
  const { askBeverly } = useSettlementActions();
  return (
    <AskBeverlyDialog
      onClose={onClose}
      onSend={async (message) => {
        const result = await askBeverly("Question about my agreement", message, key);
        if (result.ok) {
          onClose();
          onDone("Your question was sent to Beverly");
        }
        return result;
      }}
    />
  );
}
