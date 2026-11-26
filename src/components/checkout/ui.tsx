import type { ReactNode } from "react";
import { copy } from "@/config/copy";

const fieldClass =
  "h-10 w-full rounded-sm border bg-white px-3 text-sm text-foreground outline-none transition placeholder:text-neutral-400 focus:border-accent focus:ring-1 focus:ring-accent/20";

export function LockIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
    >
      <rect x="4.25" y="9" width="11.5" height="7.5" rx="1.5" />
      <path d="M7 9V6.75a3 3 0 0 1 6 0V9" />
    </svg>
  );
}

export function Section({
  id,
  step,
  title,
  children,
  divided = true,
}: {
  id: string;
  step: string;
  title: string;
  children: ReactNode;
  divided?: boolean;
}) {
  return (
    <section
      data-edit={id}
      aria-labelledby={`${id}-title`}
      className={divided ? "border-t border-line pt-6" : undefined}
    >
      <div className="mb-3">
        <span className="sr-only">{step}</span>
        <h2 id={`${id}-title`} className="text-base font-semibold">
          {title}
        </h2>
      </div>
      {children}
    </section>
  );
}

export function TextField({
  id,
  label,
  value,
  onChange,
  error,
  autoComplete,
  type = "text",
  inputMode,
  placeholder,
  optional = false,
  className = "",
  maxLength,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  autoComplete?: string;
  type?: string;
  inputMode?: "text" | "email" | "tel" | "numeric";
  placeholder?: string;
  optional?: boolean;
  className?: string;
  maxLength?: number;
}) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={id} className="text-sm">
        {label}
        {optional ? (
          <span className="ml-1.5 font-normal text-muted">{copy.optional}</span>
        ) : null}
      </label>
      <input
        id={id}
        name={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        autoComplete={autoComplete}
        type={type}
        inputMode={inputMode}
        placeholder={placeholder}
        maxLength={maxLength}
        className={`${fieldClass} ${error ? "border-danger" : "border-line"}`}
      />
      {error ? (
        <p id={`${id}-error`} className="text-sm text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function SelectField({
  id,
  label,
  value,
  onChange,
  error,
  autoComplete,
  children,
  className = "",
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  autoComplete?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={id} className="text-sm">
        {label}
      </label>
      <select
        id={id}
        name={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        autoComplete={autoComplete}
        className={`${fieldClass} ${error ? "border-danger" : "border-line"}`}
      >
        {children}
      </select>
      {error ? (
        <p id={`${id}-error`} className="text-sm text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function Choice({
  id,
  name,
  checked,
  onSelect,
  title,
  detail,
  price,
  mark,
}: {
  id: string;
  name: string;
  checked: boolean;
  onSelect: () => void;
  title: string;
  detail?: string;
  price?: string;
  mark?: ReactNode;
}) {
  return (
    <label
      htmlFor={id}
      className={`flex cursor-pointer items-start gap-3 border px-3 py-2.5 transition ${
        checked ? "border-accent bg-accent/5" : "border-line bg-white hover:border-neutral-400"
      }`}
    >
      <input
        id={id}
        type="radio"
        name={name}
        checked={checked}
        onChange={onSelect}
        className="size-4 accent-accent"
      />
      <span className="min-w-0 flex-1">
        {mark ? (
          <span className="block">
            <span className="sr-only">{title}</span>
            {mark}
          </span>
        ) : (
          <span className="block text-sm font-medium">{title}</span>
        )}
        {detail ? <span className="mt-0.5 block text-sm text-muted">{detail}</span> : null}
      </span>
      {price ? <span className="text-sm font-medium tabular-nums">{price}</span> : null}
    </label>
  );
}
