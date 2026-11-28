import * as React from "react";
import { cn } from "@/lib/utils";

export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, rows = 4, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        rows={rows}
        className={cn(
          "flex w-full rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2.5 text-[15px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors",
          "disabled:cursor-not-allowed disabled:bg-[var(--bg-surface-muted)] disabled:opacity-60",
          "aria-[invalid=true]:border-[var(--status-danger-fg)] aria-[invalid=true]:bg-[var(--status-danger-bg)]/30",
          className,
        )}
        {...props}
      />
    );
  },
);

Textarea.displayName = "Textarea";

