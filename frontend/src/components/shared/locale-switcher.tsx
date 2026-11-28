"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Languages } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { cn } from "@/lib/utils";

export interface LocaleSwitcherProps {
  locale: Locale;
  className?: string;
}

/**
 * Switches between English (en) and Swahili (sw) while preserving the current sub-route.
 */
export function LocaleSwitcher({ locale, className }: LocaleSwitcherProps) {
  const pathname = usePathname() || `/${locale}`;
  const targetLocale: Locale = locale === "en" ? "sw" : "en";
  const dict = getDictionary(locale);

  const segments = pathname.split("/");
  if (segments[1] === "en" || segments[1] === "sw") {
    segments[1] = targetLocale;
  } else {
    segments.splice(1, 0, targetLocale);
  }
  const targetHref = segments.join("/") || `/${targetLocale}`;

  return (
    <Link
      href={targetHref}
      aria-label={`${dict.language.label}: ${dict.language.switchTo}`}
      className={cn(
        "inline-flex min-h-[44px] items-center gap-2 rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-surface-warm)]",
        className,
      )}
    >
      <Languages className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{dict.language.switchTo}</span>
    </Link>
  );
}

