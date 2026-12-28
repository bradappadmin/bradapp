import { useId, useState, type ChangeEvent } from "react";

const fieldClass =
  "w-full rounded-md border border-white/10 bg-bay-panel py-2.5 pl-3 pr-11 text-sm text-mist outline-none ring-lime/40 focus:ring-2";

type PasswordFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: "current-password" | "new-password";
  name: string;
  required?: boolean;
  minLength?: number;
  /** Extra class on the outer label wrapper. */
  className?: string;
};

/**
 * Password input with show/hide control — helps check typos and works with browser save.
 */
export function PasswordField({
  label,
  value,
  onChange,
  autoComplete,
  name,
  required = true,
  minLength,
  className,
}: PasswordFieldProps) {
  const inputId = useId();
  const [visible, setVisible] = useState(false);

  return (
    <label
      className={`flex flex-col gap-1.5 text-xs uppercase tracking-wide text-steel ${className ?? ""}`}
      htmlFor={inputId}
    >
      {label}
      <span className="relative block">
        <input
          id={inputId}
          className={fieldClass}
          type={visible ? "text" : "password"}
          name={name}
          autoComplete={autoComplete}
          required={required}
          minLength={minLength}
          value={value}
          onChange={(event: ChangeEvent<HTMLInputElement>) => onChange(event.target.value)}
          aria-label={label}
        />
        <button
          type="button"
          tabIndex={0}
          onClick={() => setVisible((prev) => !prev)}
          className="absolute inset-y-0 right-0 flex min-h-10 min-w-10 items-center justify-center px-3 text-steel transition hover:text-lime"
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          aria-pressed={visible}
        >
          <EyeIcon open={visible} />
        </button>
      </span>
    </label>
  );
}

function EyeIcon({ open }: { open: boolean }) {
  if (open) {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M3 3l18 18M10.5 10.7a2.5 2.5 0 003.5 3.5M9.4 5.5A10.4 10.4 0 0112 5c5.2 0 9.1 3.6 10.5 7-.5 1.2-1.3 2.5-2.4 3.6M6.1 6.2C4.4 7.5 3.2 9.2 2.5 12c1.4 3.4 5.3 7 10.5 7 1.3 0 2.5-.2 3.6-.6"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M2.5 12C3.9 8.6 7.8 5 13 5s9.1 3.6 10.5 7c-1.4 3.4-5.3 7-10.5 7S3.9 15.4 2.5 12z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <circle cx="13" cy="12" r="3" stroke="currentColor" strokeWidth="1.75" />
    </svg>
  );
}
