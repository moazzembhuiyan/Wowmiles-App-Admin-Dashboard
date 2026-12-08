"use client";

import { useState, useTransition } from "react";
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
} from "./service-form-data";
import { SERVICE_TYPES, type Service } from "./services";
import { useServiceActions } from "./actions";
import { EarningPanel } from "./earning-panel";

const PAIR = "grid grid-cols-1 gap-x-5 gap-y-4 sm:grid-cols-2";
const LIST_HREF = "/vendor/services";

/** Add a service, or edit an existing one when `service` is passed. */
export function ServiceForm({ service }: { service?: Service }) {
  const router = useRouter();
  const { toast, show } = useToast();
  const { saveService } = useServiceActions();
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

  const text = (key: "name" | "code" | "destinations" | "availableFrom" | "availableUntil", extra?: { type?: string; placeholder?: string }) => (
    <Input {...extra} value={values[key]} invalid={!!errors[key]} onChange={(e) => set(key, e.target.value)} />
  );

  const [pending, startTransition] = useTransition();
  const [createdId, setCreatedId] = useState<string | null>(service?.id ?? null);

  function persist(found: ServiceErrors, submit: boolean, done: () => void) {
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    startTransition(async () => {
      const result = await saveService(createdId, values, submit);
      if (!result.ok) return show(result.error);
      setCreatedId(result.data);
      setSaved(values);
      done();
    });
  }

  const saveDraft = () => persist(validateDraft(values), false, () => show("Draft saved"));
  const submit = () => persist(validateSubmission(values), !service || service.status === "Draft", () => setSubmitted(true));

  function addAnother() {
    setCreatedId(null);
    setValues(EMPTY_SERVICE);
    setSaved(EMPTY_SERVICE);
    setSubmitted(false);
  }

  const actions = (
    <>
      <Button onClick={() => (dirty ? setDiscarding(true) : router.push(LIST_HREF))}>Cancel</Button>
      {(!service || service.status === "Draft") && <Button disabled={pending} onClick={saveDraft}>Save as draft</Button>}
      <Button variant="primary" pending={pending} disabled={!dirty && !!service && service.status !== "Draft"} onClick={submit}>
        {service && service.status !== "Draft" ? "Save changes" : "Submit for review"}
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
                <Field label="Destinations" hint="Airport codes or places, separated by commas">
                  {text("destinations", { placeholder: "e.g. DXB, LHR" })}
                </Field>
              </div>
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
              <Field label="Terms and conditions">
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
            ? `${values.name} was updated. Beverly reviews material changes before they go live.`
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
