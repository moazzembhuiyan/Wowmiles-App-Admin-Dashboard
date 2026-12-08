"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { PauseCircle, PencilLine, PlayCircle, Send } from "lucide-react";
import { PageMeta } from "@/components/layout/page-meta";
import {
  BackLink,
  Button,
  Callout,
  DetailRow,
  FormFrame,
  LinkButton,
  Panel,
  Pill,
  SplitLayout,
  useToast,
} from "@/components/ui";
import {
  STATUS_TONE,
  formatDate,
  formatRate,
  type Service,
  type ServiceStatus,
} from "./services";
import { useServiceActions } from "./actions";
import { PauseServiceDialog } from "./pause-service-dialog";

function subtitleFor(service: Service, status: ServiceStatus) {
  const since = status === "Live" ? `live since ${formatDate(service.availableFrom)}` : status.toLowerCase();
  return `${service.type} · ${service.code} · ${since}`;
}

export function ServiceDetail({ service }: { service: Service }) {
  const { toast, show } = useToast();
  const { pauseService, resumeService, submitService } = useServiceActions();
  const router = useRouter();
  const [, startTransition] = useTransition();
  const status = service.status;
  const [confirmPause, setConfirmPause] = useState(false);

  const act = (call: () => Promise<{ ok: boolean; error?: string }>, message: string) =>
    startTransition(async () => {
      const result = await call();
      if (result.ok) {
        show(message);
        router.refresh();
      } else show(result.error ?? "Something went wrong");
    });

  const actions = (
    <>
      {status === "Live" && (
        <Button onClick={() => setConfirmPause(true)}>
          <PauseCircle size={16} /> Pause service
        </Button>
      )}
      {status === "Paused" && (
        <Button onClick={() => act(() => resumeService(service.id), `${service.name} is live again`)}>
          <PlayCircle size={16} /> Resume service
        </Button>
      )}
      {status === "Draft" && (
        <Button onClick={() => act(() => submitService(service.id), `${service.name} sent for review`)}>
          <Send size={16} /> Submit for review
        </Button>
      )}
      <LinkButton href={`/vendor/services/${service.id}/edit`}>
        <PencilLine size={16} /> Edit service
      </LinkButton>
    </>
  );

  return (
    <>
      <PageMeta title={service.name} subtitle={subtitleFor(service, status)} />
      <FormFrame actions={actions}>
        <div className="flex flex-col gap-5">
          <BackLink href="/vendor/services">All services</BackLink>
          <SplitLayout
            aside={
              <>
                <Panel title="Details">
                  <DetailRow label="Status" value={<Pill tone={STATUS_TONE[status]}>{status}</Pill>} />
                  <DetailRow label="Commission rate" sub="Set by Beverly" value={formatRate(service.rate)} />
                  <DetailRow label="Available from" value={formatDate(service.availableFrom)} />
                  <DetailRow label="Available until" value={formatDate(service.availableUntil)} />
                  <DetailRow label="Last edited" value={service.lastEdited} />
                  {service.reviewNote && <DetailRow label="Review note" sub="From Beverly" value={service.reviewNote} />}
                </Panel>
                <Callout tone="neutral" title="Pausing a service">
                  Pausing stops new bookings. Miles already earned on past bookings are never taken back.
                </Callout>
              </>
            }
          >
            <Panel title="What agents see">
              <DetailRow label="Destinations" value={service.destinations || "Not set"} />
              <DetailRow label="Terms and conditions" sub="Shown at booking" value={service.conditions || "None"} />
            </Panel>
          </SplitLayout>
        </div>
      </FormFrame>

      <PauseServiceDialog
        service={confirmPause ? service : null}
        onCancel={() => setConfirmPause(false)}
        onConfirm={() => {
          setConfirmPause(false);
          act(() => pauseService(service.id), `${service.name} paused`);
        }}
      />
      {toast}
    </>
  );
}
