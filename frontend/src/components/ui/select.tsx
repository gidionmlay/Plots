import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement>;

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <div className="relative w-full">
        <select
          ref={ref}
          className={cn(
            "flex min-h-[44px] w-full appearance-none rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-surface)] py-2 pl-3 pr-10 text-[15px] text-[var(--text-primary)] transition-colors",
            "disabled:cursor-not-allowed disabled:bg-[var(--bg-surface-muted)] disabled:opacity-60",
            "aria-[invalid=true]:border-[var(--status-danger-fg)] aria-[invalid=true]:bg-[var(--status-danger-bg)]/30",
            className,
          )}
          {...props}
        >
          {children}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]"
          aria-hidden="true"
        />
      </div>
    );
  },
);

Select.displayName = "Select";

