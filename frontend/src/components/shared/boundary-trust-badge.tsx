import * as React from "react";
import { FileCheck2, Info, ShieldCheck } from "lucide-react";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { cn } from "@/lib/utils";
import type { BoundarySource } from "@/types/plot";

const BOUNDARY_META: Record<
  BoundarySource,
  {
    variant: NonNullable<BadgeProps["variant"]>;
    Icon: React.ComponentType<{ className?: string }>;
    detailKey:
      | "broker_drawn_detail"
      | "survey_supported_detail"
      | "authoritatively_verified_detail";
  }
> = {
  broker_drawn: {
    variant: "warning",
    Icon: Info,
    detailKey: "broker_drawn_detail",
  },
  survey_supported: {
    variant: "info",
    Icon: FileCheck2,
    detailKey: "survey_supported_detail",
  },
  authoritatively_verified: {
    variant: "success",
    Icon: ShieldCheck,
    detailKey: "authoritatively_verified_detail",
  },
};

export interface BoundaryTrustBadgeProps {
  source: BoundarySource;
  locale?: Locale;
  showDetail?: boolean;
  className?: string;
}

/**
 * Enforces the 3-tier boundary trust visual hierarchy.
 * Broker-drawn polygons are always labeled as indicative (amber + info icon),
 * never styled as official cadastral or legal verification.
 */
export function BoundaryTrustBadge({
  source,
  locale = "en",
  showDetail = false,
  className,
}: BoundaryTrustBadgeProps) {
  const dict = getDictionary(locale);
  const { variant, Icon, detailKey } = BOUNDARY_META[source];

  return (
    <div className={cn("inline-flex flex-col gap-1", className)}>
      <Badge variant={variant} className="w-fit">
        <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{dict.boundaryTrust[source]}</span>
      </Badge>
      {showDetail && (
        <p className="text-xs text-[var(--text-secondary)]">
          {dict.boundaryTrust[detailKey]}
        </p>
      )}
    </div>
  );
}

