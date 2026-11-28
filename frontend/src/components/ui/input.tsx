import * as React from "react";
import { cn } from "@/lib/utils";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = "text", ...props }, ref) => {
    return (
      <input
        ref={ref}
        type={type}
        className={cn(
          "flex min-h-[44px] w-full rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-[15px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors",
          "disabled:cursor-not-allowed disabled:bg-[var(--bg-surface-muted)] disabled:opacity-60",
          "aria-[invalid=true]:border-[var(--status-danger-fg)] aria-[invalid=true]:bg-[var(--status-danger-bg)]/30",
          className,
        )}
        {...props}
      />
    );
  },
);

Input.displayName = "Input";

