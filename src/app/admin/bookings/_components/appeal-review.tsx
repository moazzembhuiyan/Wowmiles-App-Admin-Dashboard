"use client";

import { CircleCheck } from "lucide-react";
import { useState } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { Button, FormActionBar, PageBody, StatCard, useToast } from "@/components/ui";
import { useBookingActions } from "./actions";
import { eur, type Appeal } from "./types";
import { EvidenceRequestModal } from "./evidence-request-modal";
import { AppealDecisionModal, type AppealRuling } from "./appeal-decision-modal";
import { AgentCase, DecisionOutcomes, SupplierCase } from "./appeal-evidence";
import { BackLink } from "./booking-parts";

type Decision = AppealRuling | "evidence";

const decisionCopy: Record<Decision, string> = {
  agent: "Decided for the agent",
  supplier: "Decided for the supplier",
  custom: "Decided on a custom value",
  evidence: "More evidence requested",
};

export function AppealReview({ appeal: a }: { appeal: Appeal }) {
  const { decideAppeal, requestAppealEvidence } = useBookingActions();
  const decision: Decision | null = a.decision;
  const [pending, setPending] = useState<AppealRuling | null>(null);
  const [askingEvidence, setAskingEvidence] = useState(false);
  const { toast, show } = useToast();
  const decided = !a.decidable;

  return (
    <>
      <PageMeta
        title={`Appeal — ${a.ref}`}
        subtitle={`${a.agency} appeals ${a.supplier}’s rejection · raised ${a.raised}`}
      />
      <PageBody className="gap-5 pb-6">
        <BackLink href="/admin/bookings/appeals">All appeals</BackLink>

        {decision && (
          <div className="flex items-center gap-3 rounded-[14px] bg-success-subtle px-4 py-3 text-[14px] leading-5 text-success-ink">
            <CircleCheck size={18} />
            <p>
              {decisionCopy[decision]}.{" "}
              {decision === "evidence"
                ? "The decision clock restarts when the agent replies."
                : "The decision is final and appears in the agent’s ledger and the supplier’s statement."}
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Miles at stake" value={a.miles} sub={`For ${a.agent}`} />
          <StatCard label="Agent says" value={eur(a.agentValue)} sub="Booking value registered" />
          <StatCard label="Reservation" value={a.ref} sub={`With ${a.supplier}`} />
          <StatCard tone="warning" label="Waiting" value={`${a.waitingDays} days`} sub="Target: decide within 5" />
        </div>

        <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="flex flex-col gap-5">
            <SupplierCase appeal={a} />
            <AgentCase appeal={a} />
          </div>
          <div className="flex flex-col gap-5">
            <DecisionOutcomes appeal={a} />
          </div>
        </div>
      </PageBody>

      <FormActionBar>
        <Button
          size="lg"
          disabled={decided}
          onClick={() => setAskingEvidence(true)}
        >
          Ask for more evidence
        </Button>
        <Button size="lg" disabled={decided} onClick={() => setPending("custom")}>
          Decide on a custom value
        </Button>
        <Button size="lg" disabled={decided} onClick={() => setPending("supplier")}>
          Decide for supplier
        </Button>
        <Button size="lg" variant="primary" disabled={decided} onClick={() => setPending("agent")}>
          Decide for agent
        </Button>
      </FormActionBar>

      {askingEvidence && (
        <EvidenceRequestModal
          appeal={a}
          onCancel={() => setAskingEvidence(false)}
          onSend={async (question) => {
            const res = await requestAppealEvidence(a.id, question);
            if (!res.ok) return show(res.error);
            setAskingEvidence(false);
            show("Asked the agent for more evidence.");
          }}
        />
      )}
      {pending && (
        <AppealDecisionModal
          appeal={a}
          ruling={pending}
          onCancel={() => setPending(null)}
          onRecord={async (note, amount) => {
            const kind = pending === "agent" ? "for_agent" : pending === "supplier" ? "for_supplier" : "custom";
            const res = await decideAppeal(a.id, kind, note, amount);
            if (!res.ok) return show(res.error);
            setPending(null);
            show("Decision recorded. Both sides have been notified.");
          }}
        />
      )}
      {toast}
    </>
  );
}
