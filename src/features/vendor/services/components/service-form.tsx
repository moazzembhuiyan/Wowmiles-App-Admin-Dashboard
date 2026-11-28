"use client";

import { usePending } from "@/lib/use-pending";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  BackLink,
  Button,
  ConfirmModal,
  Field,
  FormFrame,
  Input,
  Panel,
  SelectField,
  SplitLayout,
  SuccessModal,
  Textarea,
  useToast,
} from "@/components/ui";
import { useUnsavedWarning } from "@/lib/use-unsaved-warning";
import {
  EMPTY_SERVICE,
  validateDraft,
  validateSubmission,
  valuesFromService,
  type ServiceErrors,
  type ServiceValues,
} from "../data/service-form";
import { DESTINATION_OPTIONS, SERVICE_TYPES, type Service } from "../data/services";
import { EarningPanel } from "./earning-panel";

const PAIR = "grid grid-cols-1 gap-x-5 gap-y-4 sm:grid-cols-2";
const LIST_HREF = "/vendor/services";

/** Add a service, or edit an existing one when `service` is passed. */
export function ServiceForm({ service }: { service?: Service }) {
  const router = useRouter();
  const { toast, show } = useToast();
  const initial = service ? valuesFromService(service) : EMPTY_SERVICE;
  const [values, setValues] = useState<ServiceValues>(initial);
  const [saved, setSaved] = useState<ServiceValues>(initial);
  const [errors, setErrors] = useState<ServiceErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [discarding, setDiscarding] = useState(false);

  const dirty = JSON.stringify(values) !== JSON.stringify(saved);
  useUnsavedWarning(dirty && !submitted);

  const set = <K extends keyof ServiceValues>(key: K, value: ServiceValues[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const text = (key: "name" | "code" | "availableFrom" | "availableUntil", extra?: { type?: string; placeholder?: string }) => (
    <Input {...extra} value={values[key]} invalid={!!errors[key]} onChange={(e) => set(key, e.target.value)} />
  );

  function saveDraft() {
    const found = validateDraft(values, service?.id);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    setSaved(values);
    show("Draft saved");
  }

  const { pending, run } = usePending();
  function submit() {
    const found = validateSubmission(values, service?.id);
    setErrors(found);
    if (Object.keys(found).length === 0) run(() => setSubmitted(true));
  }

  function addAnother() {
    setValues(EMPTY_SERVICE);
    setSaved(EMPTY_SERVICE);
    setSubmitted(false);
  }

  const actions = (
    <>
      <Button onClick={() => (dirty ? setDiscarding(true) : router.push(LIST_HREF))}>Cancel</Button>
      {!service && <Button onClick={saveDraft}>Save as draft</Button>}
      <Button variant="primary" pending={pending} disabled={!dirty && !!service} onClick={submit}>
        {service ? "Save changes" : "Submit for review"}
      </Button>
    </>
  );

  return (
    <>
      <FormFrame actions={actions}>
        <div className="flex flex-col gap-5">
          <BackLink href={service ? `${LIST_HREF}/${service.id}` : LIST_HREF}>{service ? service.name : "All services"}</BackLink>
          <SplitLayout aside={<EarningPanel rate={service?.rate} />}>
            <Panel title="Service" bodyClassName="flex flex-col gap-4">
              <div className={PAIR}>
                <Field label="Service name" error={errors.name}>
                  {text("name", { placeholder: "e.g. Economy Saver" })}
                </Field>
                <Field label="Your reference code" hint="Must be unique" error={errors.code}>
                  {text("code", { placeholder: "e.g. EK-ECO-SV" })}
                </Field>
              </div>
              <div className={PAIR}>
                <SelectField label="Type" value={values.type} options={[...SERVICE_TYPES]} onChange={(e) => set("type", e.target.value as ServiceValues["type"])} />
                <SelectField label="Destinations" value={values.destinations} options={DESTINATION_OPTIONS} onChange={(e) => set("destinations", e.target.value)} />
              </div>
              <Field label="What agents see" error={errors.description}>
                <Textarea
                  value={values.description}
                  invalid={!!errors.description}
                  placeholder="Describe what is included, in one or two lines."
                  onChange={(e) => set("description", e.target.value)}
                />
              </Field>
            </Panel>
            <Panel title="Terms" bodyClassName="flex flex-col gap-4">
              <div className={PAIR}>
                <Field label="Available from" error={errors.availableFrom}>
                  {text("availableFrom", { type: "date" })}
                </Field>
                <Field label="Available until" hint="Leave empty for no end date" error={errors.availableUntil}>
                  {text("availableUntil", { type: "date" })}
                </Field>
              </div>
              <Field label="Conditions">
                <Textarea
                  value={values.conditions}
                  placeholder="Anything agents must know before booking."
                  onChange={(e) => set("conditions", e.target.value)}
                />
              </Field>
            </Panel>
          </SplitLayout>
        </div>
      </FormFrame>

      <ConfirmModal
        open={discarding}
        title="Discard your changes?"
        body="What you entered on this page has not been saved."
        confirmLabel="Discard"
        cancelLabel="Keep editing"
        danger
        onCancel={() => setDiscarding(false)}
        onConfirm={() => router.push(LIST_HREF)}
      />
      <SuccessModal
        open={submitted}
        title={service ? "Changes saved" : "Submitted for review"}
        body={
          service
            ? `${values.name} was updated. Beverly will review the changes before they go live.`
            : `${values.name} is now in Pending review. You will be told as soon as Beverly approves it.`
        }
        secondary={service ? "View service" : "Add another"}
        onSecondary={() => (service ? router.push(`${LIST_HREF}/${service.id}`) : addAnother())}
        onDone={() => router.push(LIST_HREF)}
      />
      {toast}
    </>
  );
}
