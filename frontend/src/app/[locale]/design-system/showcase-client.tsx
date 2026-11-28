"use client";

import * as React from "react";
import { MapPin } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { AreaDisplay } from "@/components/shared/area-display";
import { BoundaryTrustBadge } from "@/components/shared/boundary-trust-badge";
import { ListingStatusBadge } from "@/components/shared/listing-status-badge";
import { PriceDisplay } from "@/components/shared/price-display";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import type { PlotListingStatus, PlotSummary } from "@/types/plot";

const ALL_STATUSES: readonly PlotListingStatus[] = [
  "draft",
  "submitted",
  "under_review",
  "published",
  "reserved",
  "sold",
  "withdrawn",
  "rejected",
];

export interface DesignSystemShowcaseProps {
  locale: Locale;
  samplePlots: readonly PlotSummary[];
}

export function DesignSystemShowcase({
  locale,
  samplePlots,
}: DesignSystemShowcaseProps) {
  const dict = getDictionary(locale);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [showAlert, setShowAlert] = React.useState(true);
  const [plotTitle, setPlotTitle] = React.useState("");
  const [titleError, setTitleError] = React.useState<string | undefined>(
    undefined,
  );

  const handleValidateForm = (event: React.FormEvent) => {
    event.preventDefault();
    if (!plotTitle.trim()) {
      setTitleError(
        locale === "sw"
          ? "Tafadhali weka kichwa cha kiwanja."
          : "Please enter a plot title.",
      );
      return;
    }
    setTitleError(undefined);
    setDialogOpen(true);
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
          {dict.navigation.designSystem}
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          {dict.app.tagline}
        </p>
      </div>

      {showAlert && (
        <Alert
          tone="warning"
          title={dict.demoData.badge}
          onDismiss={() => setShowAlert(false)}
          dismissLabel={dict.common.close}
        >
          {dict.demoData.disclaimer}
        </Alert>
      )}

      {/* Domain Trust & Status Badges */}
      <Card>
        <CardHeader>
          <CardTitle>
            {locale === "sw"
              ? "Hali za Matangazo na Uaminifu wa Mipaka"
              : "Listing Statuses & Boundary Trust Tiers"}
          </CardTitle>
          <CardDescription>
            {locale === "sw"
              ? "Kila hali hutumia rangi, aikoni, na maandishi wazi — si rangi pekee."
              : "Every status pairs color with an icon and localized label — never color alone."}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          <div className="flex flex-wrap gap-2">
            {ALL_STATUSES.map((status) => (
              <ListingStatusBadge
                key={status}
                status={status}
                locale={locale}
              />
            ))}
          </div>

          <div className="grid gap-4 border-t border-[var(--border-subtle)] pt-4 md:grid-cols-3">
            <BoundaryTrustBadge
              source="broker_drawn"
              locale={locale}
              showDetail
            />
            <BoundaryTrustBadge
              source="survey_supported"
              locale={locale}
              showDetail
            />
            <BoundaryTrustBadge
              source="authoritatively_verified"
              locale={locale}
              showDetail
            />
          </div>
        </CardContent>
      </Card>

      {/* Sample Plot Summaries (via Repository Interface) */}
      <Card>
        <CardHeader>
          <CardTitle>
            {locale === "sw"
              ? "Muonekano wa Bei (TZS) na Ukubwa wa Makadirio"
              : "TZS Pricing & Approximate Area Formatting"}
          </CardTitle>
          <CardDescription>{dict.demoData.badge}</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          {samplePlots.map((plot) => (
            <div
              key={plot.id}
              className="flex flex-col gap-3 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <ListingStatusBadge status={plot.status} locale={locale} />
                <BoundaryTrustBadge
                  source={plot.boundarySource}
                  locale={locale}
                />
              </div>
              <h3 className="text-base font-semibold text-[var(--text-primary)]">
                {plot.title}
              </h3>
              <p className="text-sm text-[var(--text-secondary)]">
                {plot.ward}, {plot.district}, {plot.region}
              </p>
              <PriceDisplay
                amountTzs={plot.askingPriceTzs}
                pricePerSqmTzs={
                  plot.approxAreaSqm
                    ? plot.askingPriceTzs / plot.approxAreaSqm
                    : null
                }
                negotiable
                locale={locale}
              />
              <AreaDisplay
                areaSqm={plot.approxAreaSqm}
                isApproximate
                secondaryUnit="acres"
                locale={locale}
              />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Interactive Forms, Tabs, Dialog, Empty & Loading States */}
      <Tabs
        ariaLabel={
          locale === "sw" ? "Vipengele vya UI" : "UI Component Patterns"
        }
        items={[
          {
            id: "forms",
            label: locale === "sw" ? "Fomu na Uthibitishaji" : "Forms & Validation",
            content: (
              <Card>
                <form onSubmit={handleValidateForm} noValidate>
                  <CardContent className="grid gap-4 sm:grid-cols-2">
                    <FormField
                      id="demo-plot-title"
                      label={locale === "sw" ? "Kichwa cha Kiwanja" : "Plot Title"}
                      required
                      requiredLabel={dict.common.required}
                      helperText={
                        locale === "sw"
                          ? "Mfano: Kiwanja cha Makazi — Kibada"
                          : "Example: Residential Corner Plot — Kibada"
                      }
                      error={titleError}
                    >
                      <Input
                        id="demo-plot-title"
                        value={plotTitle}
                        onChange={(e) => {
                          setPlotTitle(e.target.value);
                          if (titleError) setTitleError(undefined);
                        }}
                        aria-invalid={Boolean(titleError)}
                        aria-describedby={
                          titleError
                            ? "demo-plot-title-error"
                            : "demo-plot-title-helper"
                        }
                        placeholder={
                          locale === "sw"
                            ? "Andika jina la kiwanja"
                            : "Enter plot title"
                        }
                      />
                    </FormField>

                    <FormField
                      id="demo-region"
                      label={locale === "sw" ? "Mkoa" : "Region"}
                    >
                      <Select id="demo-region" defaultValue="dar-es-salaam">
                        <option value="dar-es-salaam">Dar es Salaam</option>
                        <option value="dodoma">Dodoma</option>
                        <option value="arusha">Arusha</option>
                        <option value="mwanza">Mwanza</option>
                      </Select>
                    </FormField>

                    <FormField
                      id="demo-notes"
                      label={locale === "sw" ? "Maelezo ya Ziada" : "Additional Notes"}
                      className="sm:col-span-2"
                    >
                      <Textarea
                        id="demo-notes"
                        rows={3}
                        placeholder={
                          locale === "sw"
                            ? "Barabara, maji, umeme, na alama za karibu..."
                            : "Road access, water, electricity, and nearby landmarks..."
                        }
                      />
                    </FormField>
                  </CardContent>
                  <CardFooter>
                    <Button
                      variant="secondary"
                      onClick={() => {
                        setPlotTitle("");
                        setTitleError(undefined);
                      }}
                    >
                      {dict.common.cancel}
                    </Button>
                    <Button type="submit" variant="primary">
                      {dict.common.confirm}
                    </Button>
                  </CardFooter>
                </form>
              </Card>
            ),
          },
          {
            id: "states",
            label:
              locale === "sw"
                ? "Hali za Tupu na Kupakia"
                : "Empty & Loading States",
            content: (
              <div className="grid gap-4 md:grid-cols-2">
                <EmptyState
                  icon={<MapPin className="h-5 w-5" />}
                  title={
                    locale === "sw"
                      ? "Hakuna viwanja vilivyohifadhiwa bado"
                      : "No plots registered yet"
                  }
                  description={
                    locale === "sw"
                      ? "Anza kwa kuongeza taarifa za kiwanja na kuchora mpaka wa makadirio."
                      : "Start by adding plot details and drawing an indicative boundary."
                  }
                  action={
                    <Button onClick={() => setDialogOpen(true)}>
                      {locale === "sw"
                        ? "Fungua Kidirisha cha Mfano"
                        : "Open Sample Dialog"}
                    </Button>
                  }
                />

                <Card>
                  <CardHeader>
                    <CardTitle>{dict.common.loading}</CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-3">
                    <Skeleton className="h-5 w-2/3" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-5/6" />
                    <div className="flex gap-2 pt-2">
                      <Skeleton className="h-9 w-24" />
                      <Skeleton className="h-9 w-24" />
                    </div>
                  </CardContent>
                </Card>
              </div>
            ),
          },
        ]}
      />

      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title={
          locale === "sw"
            ? "Uthibitisho wa Kidirisha"
            : "Confirmation Dialog Preview"
        }
        description={
          locale === "sw"
            ? "Bonyeza Escape au kitufe cha kufunga ili kurudisha mwelekeo wa kibodi."
            : "Press Escape or Close to dismiss and restore keyboard focus."
        }
        closeLabel={dict.common.close}
        footer={
          <>
            <Button variant="secondary" onClick={() => setDialogOpen(false)}>
              {dict.common.cancel}
            </Button>
            <Button variant="primary" onClick={() => setDialogOpen(false)}>
              {dict.common.confirm}
            </Button>
          </>
        }
      >
        <p className="text-sm text-[var(--text-secondary)]">
          {plotTitle.trim()
            ? `${plotTitle.trim()} — ${dict.demoData.badge}`
            : dict.demoData.disclaimer}
        </p>
      </Dialog>
    </div>
  );
}

