import * as React from "react";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { cn } from "@/lib/utils";

const SQM_PER_ACRE = 4046.8564224;
const SQM_PER_HECTARE = 10_000;

export interface AreaDisplayProps {
  areaSqm: number | null;
  locale?: Locale;
  /** Defaults to true so estimated/broker-drawn areas are always labeled as approximate. */
  isApproximate?: boolean;
  secondaryUnit?: "acres" | "hectares" | "none";
  className?: string;
}

/**
 * Displays plot area in square metres with explicit approximate wording
 * and optional acres/hectares conversion using tabular numerals.
 */
export function AreaDisplay({
  areaSqm,
  locale = "en",
  isApproximate = true,
  secondaryUnit = "acres",
  className,
}: AreaDisplayProps) {
  const dict = getDictionary(locale);
  const numberLocale = locale === "sw" ? "sw-TZ" : "en-TZ";

  if (areaSqm === null || !Number.isFinite(areaSqm) || areaSqm <= 0) {
    return (
      <span className={cn("text-sm text-[var(--text-muted)]", className)}>
        {dict.units.areaUnavailable}
      </span>
    );
  }

  const formattedSqm = new Intl.NumberFormat(numberLocale, {
    maximumFractionDigits: 0,
  }).format(areaSqm);

  let secondaryText = "";
  if (secondaryUnit === "acres") {
    const acres = areaSqm / SQM_PER_ACRE;
    const formattedAcres = new Intl.NumberFormat(numberLocale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(acres);
    secondaryText = ` (${formattedAcres} ${dict.units.acres})`;
  } else if (secondaryUnit === "hectares") {
    const hectares = areaSqm / SQM_PER_HECTARE;
    const formattedHa = new Intl.NumberFormat(numberLocale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(hectares);
    secondaryText = ` (${formattedHa} ${dict.units.hectares})`;
  }

  return (
    <span
      className={cn(
        "tabular-nums text-sm font-medium text-[var(--text-primary)]",
        className,
      )}
    >
      {isApproximate ? `${dict.units.approxPrefix} ` : ""}
      {formattedSqm} {dict.units.sqm}
      {secondaryText && (
        <span className="font-normal text-[var(--text-secondary)]">
          {secondaryText}
        </span>
      )}
    </span>
  );
}

