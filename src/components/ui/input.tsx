import type { LucideIcon } from "lucide-react";
import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type ControlSize = "md" | "lg";

const base =
  "w-full rounded-xl border bg-surface text-ink outline-none transition placeholder:text-ink-tertiary focus:border-brand focus:ring-2 focus:ring-brand/15";

const heights: Record<ControlSize, string> = {
  md: "h-[42px] px-3.5 text-[14px]",
  lg: "h-[54px] px-4 text-[16px]",
};

/** Class string shared by Input and Select. */
export function controlClass({ size = "md", invalid = false }: { size?: ControlSize; invalid?: boolean } = {}) {
  return cn(base, heights[size], invalid ? "border-error focus:border-error focus:ring-error/15" : "border-hairline");
}

/** Plain 42px input class for hand-written inputs. Prefer `Input`. */
export const inputClass = controlClass();

type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "size"> & {
  size?: ControlSize;
  invalid?: boolean;
  icon?: LucideIcon;
};

export function Input({ size, invalid, icon: Icon, className, ...props }: InputProps) {
  const input = (
    <input
      {...props}
      aria-invalid={invalid || undefined}
      className={cn(controlClass({ size, invalid }), Icon && "pl-11", className)}
    />
  );
  if (!Icon) return input;
  return (
    <span className="relative block">
      <Icon size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-tertiary" />
      {input}
    </span>
  );
}

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean };

export function Textarea({ invalid, className, ...props }: TextareaProps) {
  return (
    <textarea
      {...props}
      aria-invalid={invalid || undefined}
      className={cn(
        base,
        "min-h-[88px] resize-y px-4 py-3 text-[16px] leading-6",
        invalid ? "border-error focus:border-error focus:ring-error/15" : "border-hairline",
        className,
      )}
    />
  );
}
