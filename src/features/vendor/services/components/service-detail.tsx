"use client";

import { useState } from "react";
import { PauseCircle, PencilLine, PlayCircle } from "lucide-react";
import { PageMeta } from "@/components/layout/page-meta";
import {
  BackLink,
  Button,
  Callout,
  Card,
  CardHeader,
  DetailRow,
  FormFrame,
  LinkButton,
  Panel,
  Pill,
  SplitLayout,
  StatCard,
  useToast,
} from "@/components/ui";
import { formatEur } from "@/lib/format-eur";
import {
  STATUS_TONE,
  formatDate,
  formatRate,
  serviceInsights,
  type Service,
  type ServiceStatus,
} from "../data/services";
import { PauseServiceDialog } from "./pause-service-dialog";

function subtitleFor(service: Service, status: ServiceStatus) {
  const since = status === "Live" ? `live since ${formatDate(service.availableFrom)}` : status.toLowerCase();
  return `${service.type} · ${service.code} · ${since}`;
}

export function ServiceDetail({ service }: { service: Service }) {
  const { toast, show } = useToast();
  const [status, setStatus] = useState<ServiceStatus>(service.status);
  const [confirmPause, setConfirmPause] = useState(false);
  const insights = serviceInsights(service);
  const hasRate = service.rate !== null;

  const actions = (
    <>
      {status === "Live" && (
        <Button onClick={() => setConfirmPause(true)}>
          <PauseCircle size={16} /> Pause service
        </Button>
      )}
      {status === "Paused" && (
        <Button
          onClick={() => {
            setStatus("Live");
            show(`${service.name} is live again`);
          }}
        >
          <PlayCircle size={16} /> Resume service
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
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Reservations" value={service.reservations} sub="Last 90 days" />
            <StatCard label="Tracked value" value={formatEur(insights.trackedValue)} sub="Confirmed bookings only" />
            <StatCard
              label="Your commission"
              value={hasRate ? formatEur(insights.commission) : "Per deal"}
              sub={hasRate ? `At ${formatRate(service.rate)}` : "Agreed with each agency"}
            />
            <StatCard
              label="Miles issued"
              value={hasRate ? insights.miles.toLocaleString("en-GB") : "—"}
              sub={`Across ${service.agencies} agencies`}
            />
          </div>

          <SplitLayout
            aside={
              <>
                <Panel title="Details">
                  <DetailRow label="Status" value={<Pill tone={STATUS_TONE[status]}>{status}</Pill>} />
                  <DetailRow label="Commission rate" sub="From contract" value={formatRate(service.rate)} />
                  <DetailRow label="Available from" value={formatDate(service.availableFrom)} />
                  <DetailRow label="Available until" value={formatDate(service.availableUntil)} />
                  <DetailRow label="Last edited" sub={`by ${service.lastEditedBy}`} value={service.lastEdited} />
                </Panel>
                <Callout tone="neutral" title="Pausing a service">
                  Pausing stops new bookings. Miles already earned on past bookings are never taken back.
                </Callout>
              </>
            }
          >
            <Card>
              <CardHeader title="Top agencies on this service" subtitle="Last 90 days" />
              {insights.topAgencies.length === 0 ? (
                <p className="border-t border-hairline px-5 py-10 text-center text-[14px] text-ink-tertiary">
                  No bookings yet. Agencies appear here once they start selling this service.
                </p>
              ) : (
                insights.topAgencies.map((a) => (
                  <DetailRow
                    key={a.name}
                    inset
                    label={a.name}
                    sub={`${a.reservations} reservations · ${a.city}`}
                    value={formatEur(a.value)}
                    valueClassName="text-[16px] font-semibold"
                  />
                ))
              )}
            </Card>
            <Panel title="What agents see">
              <DetailRow label="Description" value={service.description} />
              <DetailRow label="Destinations" sub={service.destinations.startsWith("All") ? "All current and future routes" : undefined} value={service.destinations} />
              <DetailRow label="Conditions" sub="Shown at booking" value={service.conditions} />
            </Panel>
          </SplitLayout>
        </div>
      </FormFrame>

      <PauseServiceDialog
        service={confirmPause ? service : null}
        onCancel={() => setConfirmPause(false)}
        onConfirm={() => {
          setConfirmPause(false);
          setStatus("Paused");
          show(`${service.name} paused`);
        }}
      />
      {toast}
    </>
  );
}
