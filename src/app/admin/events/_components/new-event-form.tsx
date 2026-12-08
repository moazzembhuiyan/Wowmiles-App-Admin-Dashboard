"use client";

import { useEventActions } from "./actions";
import type { EventFormValues } from "@/app/admin/events/_components/types";
import type { PartnerOption } from "@/redux/api/vendorsApi";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { XCircle } from "lucide-react";
import {
  Button,
  Callout,
  Field,
  FormActionBar,
  FormCard,
  Input,
  LinkButton,
  PageBody,
  SelectField,
  SuccessModal,
} from "@/components/ui";

const EVENT_TYPES = ["Trade fair", "Workshop", "Webinar", "Roadshow", "Familiarisation trip"];
const COUNT_WORDS = ["Zero", "One", "Two", "Three", "Four"];

type EventForm = {
  name: string;
  type: string;
  venue: string;
  starts: string;
  ends: string;
  sponsor: string;
  miles: string;
  budget: string;
};
type Errors = Partial<Record<"name" | "venue" | "starts" | "ends", string>>;

const INITIAL_FORM: EventForm = {
  name: "",
  type: "Trade fair",
  venue: "",
  starts: "",
  ends: "",
  sponsor: "",
  miles: "500",
  budget: "2000",
};

const formatDate = (value: string) =>
  value ? new Date(`${value}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "";

function validate(form: EventForm): Errors {
  const errors: Errors = {};
  if (!form.name.trim()) errors.name = "Give the event a name agents will recognise.";
  if (!form.venue.trim()) errors.venue = "Add the venue or a link for online events.";
  if (!form.starts) errors.starts = "Pick a start date.";
  if (!form.ends) errors.ends = "Pick an end date.";
  else if (form.starts && form.ends < form.starts) errors.ends = "The end date is before the start date.";
  return errors;
}

export function NewEventForm({ initial, partners = [] }: { initial?: EventFormValues; partners?: PartnerOption[] }) {
  const router = useRouter();
  const editing = !!initial;
  const { createEvent, updateEvent } = useEventActions();
  const [form, setForm] = useState<EventForm>(initial ?? INITIAL_FORM);
  const names = partners.map((p) => p.name);
  const sponsors = [{ value: "", label: "No sponsor (Wowmiles)" }, ...(form.sponsor && !names.includes(form.sponsor) ? [form.sponsor] : []), ...names];
  const [errors, setErrors] = useState<Errors>({});
  const [created, setCreated] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [serverError, setServerError] = useState("");

  const set = (key: keyof EventForm, value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined, ...(key === "starts" ? { ends: undefined } : {}) }));
  };

  const milesNum = Number(form.miles);
  const rounded = Math.min(1000, Math.max(100, Math.round(milesNum / 100) * 100));
  const needsRounding = Number.isFinite(milesNum) && form.miles !== "" && milesNum !== rounded;

  const submit = async () => {
    const next = validate(form);
    setErrors(next);
    setServerError("");
    if (Object.keys(next).length) return;
    if (needsRounding) set("miles", String(rounded));
    setPending(true);
    const input = {
      name: form.name.trim(),
      type: form.type,
      venue: form.venue.trim(),
      starts: form.starts,
      ends: form.ends,
      sponsor: form.sponsor,
      sponsorSupplier: partners.find((p) => p.name === form.sponsor)?.supplierId,
      miles: rounded,
      budgetEur: Number(form.budget) || 0,
    };
    if (initial) {
      const res = await updateEvent(initial.id, { ...input, typeChanged: form.type !== initial.type });
      setPending(false);
      if (res.ok) setCreated(initial.id);
      else setServerError(res.error);
      return;
    }
    const res = await createEvent(input);
    setPending(false);
    if (res.ok) setCreated(res.data);
    else setServerError(res.error);
  };

  const errorCount = Object.values(errors).filter(Boolean).length;

  return (
    <>
      <PageBody className="!pb-6">
        {serverError && (
          <div role="alert" className="flex items-center gap-2 rounded-xl bg-error-subtle px-4 py-3.5 text-[14px] text-error-ink">
            <XCircle size={16} className="shrink-0" />
            {serverError}
          </div>
        )}
        {errorCount > 0 && (
          <div role="alert" className="flex items-center gap-2 rounded-xl bg-error-subtle px-4 py-3.5 text-[14px] text-error-ink">
            <XCircle size={16} className="shrink-0" />
            {errorCount === 1 ? "One field needs" : `${COUNT_WORDS[errorCount]} fields need`} attention before this event can be {editing ? "saved" : "created"}.
          </div>
        )}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="flex flex-col gap-4">
            <FormCard title="Event details" subtitle="What agents will see in the calendar">
              <Field label="Event name" error={errors.name}>
                <Input
                  size="lg"
                  invalid={!!errors.name}
                  placeholder="Name this event"
                  value={form.name}
                  onChange={(e) => set("name", e.target.value)}
                />
              </Field>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <SelectField size="lg" label="Type" options={EVENT_TYPES} value={form.type} onChange={(e) => set("type", e.target.value)} />
                <Field label="Venue" error={errors.venue}>
                  <Input
                    size="lg"
                    invalid={!!errors.venue}
                    placeholder="ExCeL London"
                    value={form.venue}
                    onChange={(e) => set("venue", e.target.value)}
                  />
                </Field>
                <Field label="Starts" error={errors.starts}>
                  <Input size="lg" type="date" invalid={!!errors.starts} value={form.starts} onChange={(e) => set("starts", e.target.value)} />
                </Field>
                <Field label="Ends" error={errors.ends}>
                  <Input size="lg" type="date" invalid={!!errors.ends} value={form.ends} onChange={(e) => set("ends", e.target.value)} />
                </Field>
              </div>
            </FormCard>

            <FormCard title="Miles and funding" subtitle="Event miles are charged to the sponsor, not to the booking fund">
              <SelectField
                size="lg"
                label="Sponsor"
                hint="The organisation whose balance this is charged to"
                options={sponsors}
                value={form.sponsor}
                onChange={(e) => set("sponsor", e.target.value)}
              />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field
                  label="Miles per attendee"
                  hint={needsRounding ? `Rounded to ${rounded}. Awards move in steps of 100.` : "100 to 1,000, in steps of 100"}
                >
                  <Input size="lg" inputMode="numeric" value={form.miles} onChange={(e) => set("miles", e.target.value.replace(/\D/g, ""))} />
                </Field>
                <Field label="Budget" hint="Caps the total that can be awarded">
                  <Input
                    size="lg"
                    inputMode="numeric"
                    value={form.budget ? `€${Number(form.budget).toLocaleString("en-GB")}` : ""}
                    onChange={(e) => set("budget", e.target.value.replace(/\D/g, ""))}
                  />
                </Field>
              </div>
            </FormCard>
          </div>

          <div className="flex flex-col gap-4">
            <Callout tone="info" title="Who pays">
              Event miles come from the sponsor&apos;s own budget, separate from the booking commission fund. The sponsor&apos;s balance goes negative as
              miles are awarded and returns to zero when they pay.
            </Callout>
            <Callout tone="neutral" title="Before it goes live">
              A sponsor needs an approved credit limit before their balance is allowed to go negative. Without one the event can be created but miles
              cannot be awarded.
            </Callout>
          </div>
        </div>
      </PageBody>

      <FormActionBar>
        <LinkButton href="/admin/events" variant="secondary" size="lg">
          Cancel
        </LinkButton>
        <Button variant="primary" size="lg" pending={pending} onClick={submit}>
          {editing ? "Save changes" : "Create event"}
        </Button>
      </FormActionBar>

      {created !== null && (
        <SuccessModal
          title={editing ? "Event updated" : "Event created"}
          body={
            editing
              ? `${form.name} is saved${form.starts ? ` (${formatDate(form.starts)})` : ""}.`
              : `${form.name} is in the calendar${form.starts ? ` (${formatDate(form.starts)})` : ""}. Agents can register now, and miles are credited once you confirm attendance.`
          }
          secondary="View event"
          onSecondary={() => router.push(`/admin/events/${created}`)}
          onDone={() => router.push("/admin/events")}
        />
      )}
    </>
  );
}
