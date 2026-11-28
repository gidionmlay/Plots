import * as React from "react";
import { cn } from "@/lib/utils";

export interface FormFieldProps {
  id: string;
  label: string;
  required?: boolean;
  requiredLabel?: string;
  helperText?: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
}

/**
 * Accessible form field wrapper linking label, helper text, and inline validation errors.
 */
export function FormField({
  id,
  label,
  required = false,
  requiredLabel = "Required",
  helperText,
  error,
  className,
  children,
}: FormFieldProps) {
  const helperId = helperText ? `${id}-helper` : undefined;
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <div className="flex items-baseline justify-between gap-2">
        <label
          htmlFor={id}
          className="text-sm font-medium text-[var(--text-primary)]"
        >
          {label}
          {required && (
            <span
              className="ml-1 text-[var(--status-danger-fg)]"
              aria-hidden="true"
            >
              *
            </span>
          )}
        </label>
        {required && (
          <span className="text-xs text-[var(--text-muted)]">
            {requiredLabel}
          </span>
        )}
      </div>

      {children}

      {helperText && !error && (
        <p id={helperId} className="text-xs text-[var(--text-muted)]">
          {helperText}
        </p>
      )}

      {error && (
        <p
          id={errorId}
          role="alert"
          className="text-xs font-medium text-[var(--status-danger-fg)]"
        >
          {error}
        </p>
      )}
    </div>
  );
}

