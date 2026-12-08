import type { ReactNode, SelectHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import { Panel } from "./card";
import { Select } from "./select";
import type { ControlSize } from "./input";
import { WriteGate } from "./write-access";

type FieldProps = {
  label: string;
  hint?: string;
  error?: string;
  /** Use a plain wrapper instead of `<label>` for radio groups and composite controls. */
  group?: boolean;
  className?: string;
  children: ReactNode;
};

/** Label + control + hint/error. Wraps the control in a `<label>` so it is associated implicitly. */
export function Field({ label, hint, error, group, className, children }: FieldProps) {
  const Wrapper = group ? "div" : "label";
  return (
    <Wrapper className={cn("flex min-w-0 flex-col gap-2", className)}>
      <span className="text-[14px] font-medium leading-5 text-ink-tertiary">{label}</span>
      {children}
      {error ? (
        <span role="alert" className="text-[13px] leading-5 text-error-ink">
          {error}
        </span>
      ) : (
        hint && <span className="text-[14px] leading-5 text-ink-tertiary">{hint}</span>
      )}
    </Wrapper>
  );
}

type Option = string | { value: string; label: string };

type SelectFieldProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, "size"> & {
  label: string;
  options: Option[];
  hint?: string;
  error?: string;
  size?: ControlSize;
};

/** Field + Select built from an options list. */
export function SelectField({ label, hint, error, options, size, ...props }: SelectFieldProps) {
  return (
    <Field label={label} hint={hint} error={error}>
      <Select size={size} invalid={!!error} {...props}>
        {options.map((o) => {
          const { value, label: text } = typeof o === "string" ? { value: o, label: o } : o;
          return (
            <option key={value} value={value}>
              {text}
            </option>
          );
        })}
      </Select>
    </Field>
  );
}

/** Titled card whose children are stacked fields. */
export function FormCard({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <Panel title={title} subtitle={subtitle} bodyClassName="flex flex-col gap-4">
      {children}
    </Panel>
  );
}

/** Bottom bar pinned to the viewport for form and detail pages. Put `Button`s inside. */
export function FormActionBar({ children }: { children: ReactNode }) {
  return (
    <WriteGate>
      <div aria-hidden className="h-[76px]" />
      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-hairline bg-surface px-4 py-3.5 md:px-8 lg:left-[264px]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-end gap-3">{children}</div>
      </div>
    </WriteGate>
  );
}

/** Full-height form page: scrolling content with `FormActionBar` pinned to the viewport bottom. */
export function FormFrame({ children, actions }: { children: ReactNode; actions: ReactNode }) {
  return (
    <div className="flex min-h-[calc(100vh-88px)] flex-col">
      <div className="mx-auto w-full max-w-[1440px] flex-1 px-4 pb-8 pt-8 md:px-8">{children}</div>
      <FormActionBar>{actions}</FormActionBar>
    </div>
  );
}
