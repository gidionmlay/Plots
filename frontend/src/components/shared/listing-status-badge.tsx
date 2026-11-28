import * as React from "react";
import {
  Archive,
  CheckCircle2,
  Clock,
  FileEdit,
  Handshake,
  Send,
  Tag,
  XCircle,
} from "lucide-react";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import type { PlotListingStatus } from "@/types/plot";

const STATUS_META: Record<
  PlotListingStatus,
  {
    variant: NonNullable<BadgeProps["variant"]>;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  draft: { variant: "neutral", Icon: FileEdit },
  submitted: { variant: "info", Icon: Send },
  under_review: { variant: "warning", Icon: Clock },
  published: { variant: "success", Icon: CheckCircle2 },
  reserved: { variant: "warning", Icon: Handshake },
  sold: { variant: "neutral", Icon: Tag },
  withdrawn: { variant: "neutral", Icon: Archive },
  rejected: { variant: "danger", Icon: XCircle },
};

export interface ListingStatusBadgeProps {
  status: PlotListingStatus;
  locale?: Locale;
  className?: string;
}

/**
 * Displays a plot listing status using color, icon, and localized EN/SW text
 * so status is never communicated by color alone.
 */
export function ListingStatusBadge({
  status,
  locale = "en",
  className,
}: ListingStatusBadgeProps) {
  const dict = getDictionary(locale);
  const { variant, Icon } = STATUS_META[status];

  return (
    <Badge variant={variant} className={className}>
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{dict.listingStatus[status]}</span>
    </Badge>
  );
}

