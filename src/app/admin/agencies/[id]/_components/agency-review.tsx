"use client";

import { Writable } from "@/hooks/can";
import { AlertCircle, Check, CheckCircle2, Eye, PauseCircle, PlayCircle, Upload, XCircle } from "lucide-react";
import { useState } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { Button, Card, CardHeader, Eyebrow, PageBody, Pill, useToast } from "@/components/ui";
import { agencyBucket, agencyChecks, type Agency, type AgencyStatus } from "@/app/admin/agencies/_components/agency-types";
import { useAgencyActions } from "@/app/admin/agencies/_components/actions";
import { AgencySuspendDialog } from "./agency-suspend-dialog";
import { AgencyDecisionDialog, type DecisionKind } from "@/app/admin/agencies/_components/agency-decision-dialog";
import { BackLink } from "@/components/ui/back-link";

const decisionOutcome: Record<DecisionKind, { status: AgencyStatus; message: (a: Agency) => string }> = {
  reject: { status: "Rejected", message: (a) => `${a.name} rejected.` },
  document: { status: "Document unclear", message: (a) => `Document request sent to ${a.contactName}.` },
};

export function AgencyReview({ agency }: { agency: Agency }) {
  const [status, setStatus] = useState<AgencyStatus>(agency.status);
  const [dialog, setDialog] = useState<DecisionKind | null>(null);
  const [suspending, setSuspending] = useState(false);
  const { toast, show } = useToast();
  const { approveAgency, rejectAgency, requestAgencyDocument, suspendAgency, unsuspendAgency } = useAgencyActions();

  const bucket = agencyBucket({ status, showInPendingView: status === agency.status && agency.showInPendingView });
  const subtitle =
    bucket === "pending"
      ? `Awaiting verification · submitted ${agency.submitted}`
      : `${status} · submitted ${agency.submitted}`;

  const apply = async (next: AgencyStatus, message: string, call: () => Promise<{ ok: boolean; error?: string }>) => {
    const res = await call();
    if (!res.ok) return show(res.error ?? "Could not save this change.");
    setStatus(next);
    show(message);
  };

  const approve = () => apply("Active", `${agency.name} approved. ${agency.agents} agent accounts activated.`, () => approveAgency(agency.id));

  const suspend = (reason: string) => {
    setSuspending(false);
    if (!agency.userId) return show("This agency has no account to suspend.");
    void apply("Suspended", `${agency.name} suspended. Its account is signed out.`, () => suspendAgency(agency.userId as string, reason));
  };

  const unsuspend = () => {
    if (!agency.userId) return show("This agency has no account to unsuspend.");
    void apply("Active", `${agency.name} unsuspended. Its account can sign in again.`, () => unsuspendAgency(agency.userId as string));
  };

  const decide = (kind: DecisionKind, note: string) => {
    const outcome = decisionOutcome[kind];
    setDialog(null);
    void apply(outcome.status, outcome.message(agency), () =>
      kind === "reject" ? rejectAgency(agency.id, note) : requestAgencyDocument(agency.id, note),
    );
  };

  return (
    <PageBody>
      <PageMeta title={agency.name} subtitle={subtitle} />
      <BackLink href="/admin/agencies">All agencies</BackLink>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex flex-col gap-6">
          <DocumentCard agency={agency} />
          <SubmittedDetails agency={agency} />
        </div>

        <div className="flex flex-col gap-5">
          <ChecksCard agency={agency} />
          <Card className="p-5">
            <div className="flex items-center justify-between gap-3">
              <Eyebrow>Decision</Eyebrow>
              <Pill tone={status === "Active" ? "success" : status === "Suspended" ? "warning" : status === "Rejected" ? "neutral" : "warning"}>{status}</Pill>
            </div>
            {bucket === "pending" ? (
              <>
                <p className="mt-3 text-[15px] leading-5 text-ink-tertiary">
                  Approving activates {agency.agents} agent accounts immediately.
                </p>
                <Writable>
                <div className="mt-4 flex flex-col gap-3">
                  <Button variant="primary" onClick={approve}>
                    <Check size={16} /> Approve agency
                  </Button>
                  <Button onClick={() => setDialog("document")}>
                    <Upload size={16} /> Ask for a better document
                  </Button>
                  <Button className="border-error text-error-ink hover:bg-error-subtle" onClick={() => setDialog("reject")}>
                    <XCircle size={16} /> Reject
                  </Button>
                </div>
                </Writable>
              </>
            ) : (
              <div className="mt-3 flex flex-col gap-4">
                <p role="status" className="flex items-start gap-2 text-[15px] leading-5 text-ink-tertiary">
                  {status === "Active" ? (
                    <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-success" />
                  ) : status === "Suspended" ? (
                    <PauseCircle size={18} className="mt-0.5 shrink-0 text-warning" />
                  ) : (
                    <XCircle size={18} className="mt-0.5 shrink-0 text-ink-tertiary" />
                  )}
                  {status === "Active"
                    ? `${agency.name} is verified and active. ${agency.agents} agent accounts can sign in.`
                    : status === "Suspended"
                      ? `${agency.name} is suspended. Its account cannot sign in until you unsuspend it.`
                      : `${agency.name} is ${status.toLowerCase()}. Agent accounts cannot sign in.`}
                </p>
                <Writable>
                {status === "Active" || status === "Suspended" ? (
                  <div className="flex flex-col gap-3">
                    {status === "Active" ? (
                      <Button onClick={() => setSuspending(true)}>
                        <PauseCircle size={16} /> Suspend agency
                      </Button>
                    ) : (
                      <Button variant="primary" onClick={unsuspend}>
                        <PlayCircle size={16} /> Unsuspend agency
                      </Button>
                    )}
                    <Button className="border-error text-error-ink hover:bg-error-subtle" onClick={() => setDialog("reject")}>
                      <XCircle size={16} /> Revoke approval
                    </Button>
                  </div>
                ) : (
                  <Button variant="primary" onClick={approve}>
                    <Check size={16} /> Approve agency
                  </Button>
                )}
                </Writable>
              </div>
            )}
          </Card>
        </div>
      </div>

      <AgencyDecisionDialog kind={dialog} agencyName={agency.name} approved={status === "Active" || status === "Suspended"} onClose={() => setDialog(null)} onSubmit={decide} />
      <AgencySuspendDialog open={suspending} agencyName={agency.name} onClose={() => setSuspending(false)} onSubmit={suspend} />
      {toast}
    </PageBody>
  );
}

function DocumentCard({ agency }: { agency: Agency }) {
  return (
    <Card>
      <CardHeader
        title={agency.document.title}
        action={
          agency.document.url ? (
            <a href={agency.document.url} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-[15px] font-medium text-brand hover:underline">
              <Upload size={16} /> Download
            </a>
          ) : null
        }
      />
      <div className="mx-5 mb-5 flex min-h-[260px] flex-col items-center justify-center gap-3 rounded-2xl bg-surface-alt px-4 py-10 text-center">
        <span className="flex size-[52px] items-center justify-center rounded-2xl bg-surface text-ink-tertiary shadow-card">
          <Eye size={22} />
        </span>
        <div>
          <p className="break-all text-[18px] font-medium leading-6 text-ink">{agency.document.file}</p>
          <p className="mt-1 text-[14px] text-ink-tertiary">{agency.document.size}</p>
        </div>
      </div>
    </Card>
  );
}

function SubmittedDetails({ agency }: { agency: Agency }) {
  const rows: [string, string][] = [
    ["Legal name", agency.legalName],
    ["Trading name", agency.name],
    ["Verification route", agency.routeType],
    [agency.routeType, agency.routeNumber],
    ["Country", agency.country],
    ["Primary contact", `${agency.contactName} · ${agency.contactEmail}`],
    ["Agents registered", String(agency.agents)],
    ["Submitted", agency.submittedOn],
  ];
  return (
    <Card>
      <CardHeader title="What the agency submitted" />
      <dl>
        {rows.map(([k, v]) => (
          <div key={k} className="grid gap-1 border-t border-hairline px-5 py-3.5 sm:grid-cols-[256px_1fr] sm:items-center sm:gap-4">
            <dt className="text-[15px] text-ink-tertiary">{k}</dt>
            <dd className="break-words text-[17px] leading-6 text-ink">{v}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

function ChecksCard({ agency }: { agency: Agency }) {
  return (
    <Card className="p-5">
      <Eyebrow>Automated checks</Eyebrow>
      <ul className="mt-3 flex flex-col gap-3.5">
        {agencyChecks(agency).map((c) => (
          <li key={c.title} className="flex items-start gap-2.5">
            {c.ok ? (
              <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-success" />
            ) : (
              <AlertCircle size={20} className="mt-0.5 shrink-0 text-error" />
            )}
            <div>
              <p className="text-[15px] font-medium leading-5 text-ink">{c.title}</p>
              <p className={`text-[12px] leading-4 ${c.ok ? "text-ink-tertiary" : "text-error-ink"}`}>{c.detail}</p>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
