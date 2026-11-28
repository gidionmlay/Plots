"use client";

import * as React from "react";
import Link from "next/link";
import { MapPin, Plus } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { AreaDisplay } from "@/components/shared/area-display";
import { BoundaryTrustBadge } from "@/components/shared/boundary-trust-badge";
import { ListingStatusBadge } from "@/components/shared/listing-status-badge";
import { PriceDisplay } from "@/components/shared/price-display";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { createPlotRepository } from "@/services";
import type { PlotListingStatus, PlotRecord } from "@/types/plot";

const FILTER_STATUSES: ReadonlyArray<PlotListingStatus | "all"> = [
  "all",
  "draft",
  "submitted",
  "under_review",
  "published",
  "reserved",
  "sold",
];

export interface BrokerInventoryClientProps {
  locale: Locale;
}

export function BrokerInventoryClient({ locale }: BrokerInventoryClientProps) {
  const dict = getDictionary(locale);
  const [plots, setPlots] = React.useState<PlotRecord[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<
    PlotListingStatus | "all"
  >("all");

  React.useEffect(() => {
    let active = true;
    const repo = createPlotRepository();
    void repo.listPlots().then((list) => {
      if (!active) return;
      setPlots(list);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleStatusUpdate = async (id: string, status: PlotListingStatus) => {
    const repo = createPlotRepository();
    await repo.updatePlotStatus(id, status);
    const list = await repo.listPlots();
    setPlots(list);
  };

  const filtered = plots.filter((plot) => {
    if (statusFilter !== "all" && plot.status !== statusFilter) {
      return false;
    }
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      plot.title.toLowerCase().includes(q) ||
      plot.region.toLowerCase().includes(q) ||
      plot.district.toLowerCase().includes(q) ||
      plot.ward.toLowerCase().includes(q)
    );
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            {dict.broker.inventoryTitle}
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {dict.broker.inventorySubtitle}
          </p>
        </div>

        <Link
          href={`/${locale}/broker/plots/new`}
          className={buttonVariants({ variant: "primary" })}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          {dict.navigation.registerPlot}
        </Link>
      </div>

      <Alert tone="warning" title={dict.demoData.badge}>
        {dict.demoData.disclaimer}
      </Alert>

      {/* Search & Status Filter Bar */}
      <div className="flex flex-col gap-3 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={dict.broker.searchPlaceholder}
          aria-label={dict.broker.searchPlaceholder}
        />

        <div className="flex flex-wrap gap-1.5">
          {FILTER_STATUSES.map((status) => {
            const active = statusFilter === status;
            const label =
              status === "all"
                ? dict.broker.allStatuses
                : dict.listingStatus[status];
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                aria-pressed={active}
                className={`min-h-[36px] rounded-full border px-3 text-xs font-medium transition-colors ${
                  active
                    ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white"
                    : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-warm)]"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="grid gap-4">
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
        </div>
      )}

      {/* Empty State */}
      {!loading && filtered.length === 0 && (
        <EmptyState
          icon={<MapPin className="h-5 w-5" />}
          title={dict.broker.emptyTitle}
          description={dict.broker.emptyDescription}
          action={
            <Link
              href={`/${locale}/broker/plots/new`}
              className={buttonVariants({ variant: "primary" })}
            >
              {dict.navigation.registerPlot}
            </Link>
          }
        />
      )}

      {/* Plot Inventory List (Responsive Cards on Mobile, Structured Rows on Desktop) */}
      {!loading && filtered.length > 0 && (
        <div className="flex flex-col gap-3">
          {filtered.map((plot) => (
            <Card key={plot.id}>
              <CardContent className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <ListingStatusBadge status={plot.status} locale={locale} />
                    <BoundaryTrustBadge
                      source={plot.boundarySource}
                      locale={locale}
                    />
                  </div>

                  <h2 className="text-base font-semibold text-[var(--text-primary)]">
                    {plot.title}
                  </h2>

                  <p className="text-sm text-[var(--text-secondary)]">
                    {plot.ward}, {plot.district}, {plot.region}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 pt-1">
                    <PriceDisplay
                      amountTzs={plot.askingPriceTzs}
                      negotiable={plot.negotiable}
                      locale={locale}
                    />
                    <AreaDisplay
                      areaSqm={plot.approxAreaSqm}
                      isApproximate
                      secondaryUnit="acres"
                      locale={locale}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/${locale}/broker/plots/${encodeURIComponent(plot.id)}/edit`}
                    className={buttonVariants({
                      variant: "secondary",
                      size: "sm",
                    })}
                  >
                    {dict.broker.editPlot}
                  </Link>

                  {plot.status !== "reserved" && plot.status !== "sold" && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleStatusUpdate(plot.id, "reserved")}
                    >
                      {dict.broker.markReserved}
                    </Button>
                  )}

                  {plot.status !== "sold" && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleStatusUpdate(plot.id, "sold")}
                    >
                      {dict.broker.markSold}
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
