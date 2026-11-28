import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merge Tailwind CSS classes predictably while respecting conditional class values.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Format an integer TZS amount with locale-aware grouping.
 */
export function formatTzs(amount: number, locale: "en" | "sw" = "en"): string {
  const formatted = new Intl.NumberFormat(locale === "sw" ? "sw-TZ" : "en-TZ", {
    maximumFractionDigits: 0,
  }).format(amount);
  return `TZS ${formatted}`;
}

