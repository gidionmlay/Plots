import * as React from "react";
import { Badge } from "@/components/ui/badge";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { cn, formatTzs } from "@/lib/utils";

export interface PriceDisplayProps {
  amountTzs: number;
  locale?: Locale;
  pricePerSqmTzs?: number | null;
  negotiable?: boolean;
  installmentsAvailable?: boolean;
  size?: "default" | "lg";
  className?: string;
}

/**
 * Formats Tanzanian Shilling (TZS) land prices using tabular numerals
 * and optional localized negotiation/installment indicators.
 */
export function PriceDisplay({
  amountTzs,
  locale = "en",
  pricePerSqmTzs,
  negotiable = false,
  installmentsAvailable = false,
  size = "default",
  className,
}: PriceDisplayProps) {
  const dict = getDictionary(locale);

  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <span
        className={cn(
          "tabular-nums font-bold text-[var(--text-primary)]",
          size === "lg" ? "text-xl sm:text-2xl" : "text-base",
        )}
      >
        {formatTzs(amountTzs, locale)}
      </span>

      {(pricePerSqmTzs || negotiable || installmentsAvailable) && (
        <div className="flex flex-wrap items-center gap-1.5">
          {pricePerSqmTzs && pricePerSqmTzs > 0 && (
            <span className="tabular-nums text-xs text-[var(--text-secondary)]">
              {formatTzs(Math.round(pricePerSqmTzs), locale)} {dict.units.perSqm}
            </span>
          )}
          {negotiable && (
            <Badge variant="brand">{dict.units.negotiable}</Badge>
          )}
          {installmentsAvailable && (
            <Badge variant="neutral">{dict.units.installments}</Badge>
          )}
        </div>
      )}
    </div>
  );
}

