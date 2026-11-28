"use client";

import { useState } from "react";
import { Button, Callout, FormFrame, useToast } from "@/components/ui";
import { contractGroup, termGroups } from "@/features/provider/settlements/data/agreement";
import { AskBeverlyDialog } from "./ask-beverly-dialog";
import { TermsCard } from "./terms-card";

export function AgreementView() {
  const { toast, show } = useToast();
  const [asking, setAsking] = useState(false);

  return (
    <FormFrame
      actions={
        <>
          <Button size="lg" onClick={() => show("Agreement v2 downloaded")}>
            Download agreement
          </Button>
          <Button size="lg" variant="primary" onClick={() => setAsking(true)}>
            Ask Beverly a question
          </Button>
        </>
      }
    >
      <div className="flex flex-col items-start gap-5 lg:flex-row">
        <div className="flex w-full min-w-0 flex-col gap-4 lg:flex-1">
          {termGroups.map((group) => (
            <TermsCard key={group.title} group={group} />
          ))}
        </div>
        <div className="flex w-full flex-col gap-4 lg:w-[340px] lg:shrink-0">
          <TermsCard group={contractGroup} />
          <Callout tone="info" title="Terms are not self-service">
            You cannot change your rate or switch plan here. Ask Beverly and a new contract version is issued.
          </Callout>
        </div>
      </div>
      {asking && (
        <AskBeverlyDialog
          onClose={() => setAsking(false)}
          onSend={() => {
            setAsking(false);
            show("Your question was sent to Beverly");
          }}
        />
      )}
      {toast}
    </FormFrame>
  );
}
