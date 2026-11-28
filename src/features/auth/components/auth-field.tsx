"use client";

import { Eye, EyeOff, type LucideIcon } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import { Input } from "@/components/ui";

/** Label above a control with an inline error below. Reused for selects and file pickers. */
export function AuthFieldShell({
  label,
  htmlFor,
  error,
  errorId,
  children,
}: {
  label: string;
  htmlFor?: string;
  error?: string;
  errorId?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-[14px] font-semibold leading-5 text-ink-tertiary">
        {label}
      </label>
      {children}
      {error && (
        <p id={errorId} role="alert" className="text-[13px] leading-4 text-error-ink">
          {error}
        </p>
      )}
    </div>
  );
}

type AuthFieldProps = {
  label: string;
  icon?: LucideIcon;
  type?: "text" | "email" | "password";
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoComplete?: string;
  /** Error message; renders below the field and marks it invalid. */
  error?: string;
  /** Marks the field invalid without a message of its own (e.g. a shared rules list). */
  invalid?: boolean;
};

/** Labelled input with a leading icon, inline error and, for passwords, a show/hide toggle. */
export function AuthField({
  label,
  icon,
  type = "text",
  value,
  onChange,
  placeholder,
  autoComplete,
  error,
  invalid,
}: AuthFieldProps) {
  const id = useId();
  const errorId = `${id}-error`;
  const [revealed, setRevealed] = useState(false);
  const isPassword = type === "password";

  return (
    <AuthFieldShell label={label} htmlFor={id} error={error} errorId={errorId}>
      <div className="relative">
        <Input
          id={id}
          size="lg"
          icon={icon}
          type={isPassword && revealed ? "text" : type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          invalid={!!error || invalid}
          aria-describedby={error ? errorId : undefined}
          className={isPassword ? "pr-12!" : undefined}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setRevealed((r) => !r)}
            aria-label={revealed ? "Hide password" : "Show password"}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-ink-tertiary hover:text-ink"
          >
            {revealed ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
    </AuthFieldShell>
  );
}
