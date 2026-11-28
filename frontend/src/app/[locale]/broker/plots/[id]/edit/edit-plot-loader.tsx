"use client";

import * as React from "react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { PlotRegistrationWizard } from "@/features/plots/components/plot-registration-wizard";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { createPlotRepository } from "@/services";
import type { PlotRecord } from "@/types/plot";

export interface EditPlotLoaderProps {
  locale: Locale;
  plotId: string;
}

export function EditPlotLoader({ locale, plotId }: EditPlotLoaderProps) {
  const dict = getDictionary(locale);
  const [plot, setPlot] = React.useState<PlotRecord | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let active = true;
    const repo = createPlotRepository();
    void repo.getPlotById(plotId).then((record) => {
      if (!active) return;
      setPlot(record);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [plotId]);

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!plot) {
    return (
      <EmptyState
        title={locale === "sw" ? "Kiwanja hakikupatikana" : "Plot not found"}
        description={
          locale === "sw"
            ? "Rekodi ya kiwanja hiki haipo kwenye hifadhi ya mfano."
            : "This plot record could not be found in the current workspace."
        }
        action={
          <Link
            href={`/${locale}/broker`}
            className={buttonVariants({ variant: "primary" })}
          >
            {dict.broker.backToInventory}
          </Link>
        }
      />
    );
  }

  return <PlotRegistrationWizard locale={locale} initialPlot={plot} />;
}

