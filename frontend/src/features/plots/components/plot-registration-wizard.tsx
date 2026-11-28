"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, FileText, ImagePlus, Trash2 } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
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
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { AreaDisplay } from "@/components/shared/area-display";
import { BoundaryTrustBadge } from "@/components/shared/boundary-trust-badge";
import { PriceDisplay } from "@/components/shared/price-display";
import { PlotBoundaryEditor } from "@/features/plots/components/plot-boundary-editor";
import { validatePolygon } from "@/features/plots/geospatial";
import {
  findLocationCenter,
  TANZANIA_REGIONS,
} from "@/features/plots/tanzania-locations";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { createPlotRepository } from "@/services";
import type {
  BoundarySource,
  GeoJsonPolygon,
  LandUseCategory,
  OwnershipCategory,
  PaymentTerms,
  PlotDocumentRef,
  PlotPhotoRef,
  PlotRecord,
  PlotRecordInput,
  SurveyStatus,
} from "@/types/plot";

interface WizardFormState {
  title: string;
  description: string;
  region: string;
  district: string;
  ward: string;
  street: string;
  landmarks: string;
  landUse: LandUseCategory;
  boundary: GeoJsonPolygon | null;
  approxAreaSqm: number | null;
  askingPriceTzs: string;
  negotiable: boolean;
  paymentTerms: PaymentTerms;
  widthMeters: string;
  lengthMeters: string;
  roadAccess: string;
  waterAvailable: boolean;
  electricityAvailable: boolean;
  terrain: string;
  surveyStatus: SurveyStatus;
  ownershipCategory: OwnershipCategory;
  supportingDocuments: PlotDocumentRef[];
  photos: PlotPhotoRef[];
}

function buildInitialState(existing?: PlotRecord | null): WizardFormState {
  const defaultRegion = TANZANIA_REGIONS[0];
  const defaultDistrict = defaultRegion.districts[0];

  if (!existing) {
    return {
      title: "",
      description: "",
      region: defaultRegion.name,
      district: defaultDistrict.name,
      ward: defaultDistrict.wards[0] ?? "",
      street: "",
      landmarks: "",
      landUse: "residential",
      boundary: null,
      approxAreaSqm: null,
      askingPriceTzs: "",
      negotiable: true,
      paymentTerms: "negotiable_terms",
      widthMeters: "",
      lengthMeters: "",
      roadAccess: "",
      waterAvailable: false,
      electricityAvailable: false,
      terrain: "",
      surveyStatus: "unsurveyed",
      ownershipCategory: "sale_agreement",
      supportingDocuments: [],
      photos: [],
    };
  }

  return {
    title: existing.title,
    description: existing.description,
    region: existing.region,
    district: existing.district,
    ward: existing.ward,
    street: existing.street,
    landmarks: existing.landmarks,
    landUse: existing.landUse,
    boundary: existing.boundary,
    approxAreaSqm: existing.approxAreaSqm,
    askingPriceTzs: existing.askingPriceTzs ? String(existing.askingPriceTzs) : "",
    negotiable: existing.negotiable,
    paymentTerms: existing.paymentTerms,
    widthMeters: existing.widthMeters ? String(existing.widthMeters) : "",
    lengthMeters: existing.lengthMeters ? String(existing.lengthMeters) : "",
    roadAccess: existing.roadAccess,
    waterAvailable: existing.waterAvailable,
    electricityAvailable: existing.electricityAvailable,
    terrain: existing.terrain,
    surveyStatus: existing.surveyStatus,
    ownershipCategory: existing.ownershipCategory,
    supportingDocuments: existing.supportingDocuments,
    photos: existing.photos,
  };
}

export interface PlotRegistrationWizardProps {
  locale: Locale;
  initialPlot?: PlotRecord | null;
}

export function PlotRegistrationWizard({
  locale,
  initialPlot = null,
}: PlotRegistrationWizardProps) {
  const dict = getDictionary(locale);
  const router = useRouter();
  const [step, setStep] = React.useState(0);
  const [form, setForm] = React.useState<WizardFormState>(() =>
    buildInitialState(initialPlot),
  );
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [saving, setSaving] = React.useState(false);
  const [submitDialogOpen, setSubmitDialogOpen] = React.useState(false);
  const [statusBanner, setStatusBanner] = React.useState<{
    tone: "success" | "danger";
    message: string;
  } | null>(null);

  const steps = [
    dict.wizard.steps.basics,
    dict.wizard.steps.boundary,
    dict.wizard.steps.pricing,
    dict.wizard.steps.media,
    dict.wizard.steps.review,
  ];

  const selectedRegion =
    TANZANIA_REGIONS.find((r) => r.name === form.region) ?? TANZANIA_REGIONS[0];
  const selectedDistrict =
    selectedRegion.districts.find((d) => d.name === form.district) ??
    selectedRegion.districts[0];

  const derivedBoundarySource: BoundarySource =
    form.supportingDocuments.some((d) => d.category === "survey_plan")
      ? "survey_supported"
      : "broker_drawn";

  const parsedPrice = Number(form.askingPriceTzs.replace(/,/g, "").trim());
  const validPrice = Number.isFinite(parsedPrice) && parsedPrice > 0 ? parsedPrice : 0;
  const pricePerSqm =
    validPrice > 0 && form.approxAreaSqm && form.approxAreaSqm > 0
      ? validPrice / form.approxAreaSqm
      : null;

  const validateCurrentStep = (targetStep: number): boolean => {
    const nextErrors: Record<string, string> = {};

    if (targetStep === 0) {
      if (!form.title.trim()) {
        nextErrors.title =
          locale === "sw"
            ? "Kichwa cha kiwanja kinahitajika."
            : "Plot title is required.";
      }
      if (!form.region.trim()) {
        nextErrors.region =
          locale === "sw" ? "Chagua mkoa." : "Select a region.";
      }
      if (!form.district.trim()) {
        nextErrors.district =
          locale === "sw" ? "Chagua wilaya." : "Select a district.";
      }
      if (!form.ward.trim()) {
        nextErrors.ward =
          locale === "sw" ? "Weka kata." : "Select or enter a ward.";
      }
    }

    if (targetStep === 1 && form.boundary) {
      const check = validatePolygon(form.boundary);
      if (!check.valid && check.errorCode) {
        nextErrors.boundary = dict.mapEditor.errors[check.errorCode];
      }
    }

    if (targetStep === 2) {
      if (!validPrice) {
        nextErrors.askingPriceTzs =
          locale === "sw"
            ? "Weka bei sahihi ya TZS zaidi ya sifuri."
            : "Enter a valid asking price in TZS greater than zero.";
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleNext = () => {
    if (!validateCurrentStep(step)) return;
    setStep((prev) => Math.min(steps.length - 1, prev + 1));
  };

  const handleBack = () => {
    setErrors({});
    setStep((prev) => Math.max(0, prev - 1));
  };

  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    if (files.length === 0) return;

    const newPhotos: PlotPhotoRef[] = files.map((file, idx) => ({
      id: `photo-${Date.now()}-${idx}`,
      name: file.name,
      previewUrl: URL.createObjectURL(file),
      isCover: form.photos.length === 0 && idx === 0,
    }));

    setForm((prev) => ({
      ...prev,
      photos: [...prev.photos, ...newPhotos],
    }));
  };

  const handleDocumentUpload = (
    event: React.ChangeEvent<HTMLInputElement>,
    category: PlotDocumentRef["category"],
  ) => {
    const files = Array.from(event.target.files ?? []);
    if (files.length === 0) return;

    const newDocs: PlotDocumentRef[] = files.map((file, idx) => ({
      id: `doc-${Date.now()}-${idx}`,
      name: file.name,
      category,
      reviewStatus: "pending_review",
    }));

    setForm((prev) => ({
      ...prev,
      supportingDocuments: [...prev.supportingDocuments, ...newDocs],
    }));
  };

  const persistPlot = async (targetStatus: "draft" | "submitted") => {
    if (targetStatus === "submitted") {
      if (!validateCurrentStep(0)) {
        setStep(0);
        return;
      }
      if (!validateCurrentStep(2)) {
        setStep(2);
        return;
      }
    }

    setSaving(true);
    setStatusBanner(null);

    try {
      const repo = createPlotRepository();
      const payload: PlotRecordInput = {
        id: initialPlot?.id,
        title: form.title.trim() || "Untitled Draft Plot",
        description: form.description.trim(),
        region: form.region,
        district: form.district,
        ward: form.ward,
        street: form.street.trim(),
        landmarks: form.landmarks.trim(),
        landUse: form.landUse,
        boundary: form.boundary,
        approxAreaSqm: form.approxAreaSqm,
        widthMeters: form.widthMeters ? Number(form.widthMeters) : null,
        lengthMeters: form.lengthMeters ? Number(form.lengthMeters) : null,
        roadAccess: form.roadAccess.trim(),
        waterAvailable: form.waterAvailable,
        electricityAvailable: form.electricityAvailable,
        terrain: form.terrain.trim(),
        askingPriceTzs: validPrice,
        negotiable: form.negotiable,
        paymentTerms: form.paymentTerms,
        surveyStatus: form.surveyStatus,
        ownershipCategory: form.ownershipCategory,
        supportingDocuments: form.supportingDocuments,
        photos: form.photos,
        status: targetStatus,
        boundarySource: derivedBoundarySource,
        isDemoData: true,
      };

      await repo.savePlot(payload);
      setSubmitDialogOpen(false);
      setStatusBanner({ tone: "success", message: dict.wizard.savedSuccess });
      router.push(`/${locale}/broker`);
      router.refresh();
    } catch {
      setStatusBanner({
        tone: "danger",
        message:
          locale === "sw"
            ? "Imeshindikana kuhifadhi kiwanja. Jaribu tena."
            : "Could not save the plot record. Please try again.",
      });
    } finally {
      setSaving(false);
    }
  };

  const mapCenter = findLocationCenter(form.region, form.district);
  const locationSummary = [form.ward, form.district, form.region]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            {initialPlot ? dict.wizard.editPlotTitle : dict.wizard.newPlotTitle}
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {dict.demoData.badge}
          </p>
        </div>

        <Link
          href={`/${locale}/broker`}
          className="text-sm font-medium text-[var(--text-primary)] underline underline-offset-4 hover:text-[var(--text-secondary)]"
        >
          {dict.broker.backToInventory}
        </Link>
      </div>

      {/* Stepper */}
      <ol
        aria-label="Registration steps"
        className="grid grid-cols-2 gap-2 sm:grid-cols-5"
      >
        {steps.map((label, idx) => {
          const isCurrent = idx === step;
          const isCompleted = idx < step;
          return (
            <li key={label}>
              <button
                type="button"
                onClick={() => {
                  if (idx < step || validateCurrentStep(step)) {
                    setStep(idx);
                  }
                }}
                aria-current={isCurrent ? "step" : undefined}
                className={`flex min-h-[44px] w-full items-center gap-2 rounded-[6px] border px-3 py-2 text-left text-xs font-medium transition-colors ${
                  isCurrent
                    ? "border-[var(--brand-primary)] bg-[var(--bg-surface-warm)] text-[var(--text-primary)]"
                    : isCompleted
                      ? "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
                      : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-muted)]"
                }`}
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${
                    isCurrent || isCompleted
                      ? "bg-[var(--brand-primary)] text-white"
                      : "bg-[var(--bg-surface-muted)] text-[var(--text-secondary)]"
                  }`}
                >
                  {isCompleted ? <Check className="h-3 w-3" /> : idx + 1}
                </span>
                <span className="truncate">{label}</span>
              </button>
            </li>
          );
        })}
      </ol>

      {statusBanner && (
        <Alert tone={statusBanner.tone}>{statusBanner.message}</Alert>
      )}

      {/* Step 1: Location & Basics */}
      {step === 0 && (
        <Card>
          <CardHeader>
            <CardTitle>{dict.wizard.steps.basics}</CardTitle>
            <CardDescription>
              {locale === "sw"
                ? "Weka taarifa za msingi na eneo la kiwanja."
                : "Enter core plot details and Tanzania location hierarchy."}
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <FormField
              id="plot-title"
              label={locale === "sw" ? "Kichwa cha Kiwanja" : "Plot Title"}
              required
              requiredLabel={dict.common.required}
              error={errors.title}
              className="sm:col-span-2"
            >
              <Input
                id="plot-title"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                aria-invalid={Boolean(errors.title)}
                placeholder={
                  locale === "sw"
                    ? "Mfano: Kiwanja cha Makazi — Kibada"
                    : "Example: Residential Corner Plot — Kibada"
                }
              />
            </FormField>

            <FormField
              id="plot-region"
              label={locale === "sw" ? "Mkoa" : "Region"}
              required
              requiredLabel={dict.common.required}
              error={errors.region}
            >
              <Select
                id="plot-region"
                value={form.region}
                onChange={(e) => {
                  const region =
                    TANZANIA_REGIONS.find((r) => r.name === e.target.value) ??
                    TANZANIA_REGIONS[0];
                  const dist = region.districts[0];
                  setForm({
                    ...form,
                    region: region.name,
                    district: dist.name,
                    ward: dist.wards[0] ?? "",
                  });
                }}
              >
                {TANZANIA_REGIONS.map((region) => (
                  <option key={region.name} value={region.name}>
                    {region.name}
                  </option>
                ))}
              </Select>
            </FormField>

            <FormField
              id="plot-district"
              label={locale === "sw" ? "Wilaya" : "District"}
              required
              requiredLabel={dict.common.required}
              error={errors.district}
            >
              <Select
                id="plot-district"
                value={form.district}
                onChange={(e) => {
                  const dist =
                    selectedRegion.districts.find(
                      (d) => d.name === e.target.value,
                    ) ?? selectedRegion.districts[0];
                  setForm({
                    ...form,
                    district: dist.name,
                    ward: dist.wards[0] ?? "",
                  });
                }}
              >
                {selectedRegion.districts.map((dist) => (
                  <option key={dist.name} value={dist.name}>
                    {dist.name}
                  </option>
                ))}
              </Select>
            </FormField>

            <FormField
              id="plot-ward"
              label={locale === "sw" ? "Kata" : "Ward"}
              required
              requiredLabel={dict.common.required}
              error={errors.ward}
            >
              <Select
                id="plot-ward"
                value={form.ward}
                onChange={(e) => setForm({ ...form, ward: e.target.value })}
              >
                {selectedDistrict.wards.map((ward) => (
                  <option key={ward} value={ward}>
                    {ward}
                  </option>
                ))}
              </Select>
            </FormField>

            <FormField
              id="plot-land-use"
              label={locale === "sw" ? "Matumizi ya Ardhi" : "Land Use"}
            >
              <Select
                id="plot-land-use"
                value={form.landUse}
                onChange={(e) =>
                  setForm({
                    ...form,
                    landUse: e.target.value as LandUseCategory,
                  })
                }
              >
                <option value="residential">
                  {locale === "sw" ? "Makazi" : "Residential"}
                </option>
                <option value="commercial">
                  {locale === "sw" ? "Biashara" : "Commercial"}
                </option>
                <option value="mixed_use">
                  {locale === "sw" ? "Matumizi Mchanganyiko" : "Mixed Use"}
                </option>
                <option value="agricultural">
                  {locale === "sw" ? "Kilimo" : "Agricultural"}
                </option>
                <option value="industrial">
                  {locale === "sw" ? "Viwanda" : "Industrial"}
                </option>
              </Select>
            </FormField>

            <FormField
              id="plot-street"
              label={locale === "sw" ? "Mtaa / Kitongoji" : "Street / Neighbourhood"}
            >
              <Input
                id="plot-street"
                value={form.street}
                onChange={(e) => setForm({ ...form, street: e.target.value })}
              />
            </FormField>

            <FormField
              id="plot-landmarks"
              label={locale === "sw" ? "Alama za Karibu" : "Nearby Landmarks"}
            >
              <Input
                id="plot-landmarks"
                value={form.landmarks}
                onChange={(e) =>
                  setForm({ ...form, landmarks: e.target.value })
                }
              />
            </FormField>

            <FormField
              id="plot-description"
              label={locale === "sw" ? "Maelezo ya Kiwanja" : "Plot Description"}
              className="sm:col-span-2"
            >
              <Textarea
                id="plot-description"
                rows={4}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
              />
            </FormField>
          </CardContent>
          <CardFooter>
            <Button
              variant="secondary"
              isLoading={saving}
              onClick={() => persistPlot("draft")}
            >
              {dict.wizard.saveDraft}
            </Button>
            <Button variant="primary" onClick={handleNext}>
              {dict.wizard.next}
            </Button>
          </CardFooter>
        </Card>
      )}

      {/* Step 2: Interactive Plot Boundary */}
      {step === 1 && (
        <Card>
          <CardHeader>
            <CardTitle>{dict.wizard.steps.boundary}</CardTitle>
            <CardDescription>{dict.mapEditor.instructions}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {errors.boundary && <Alert tone="danger">{errors.boundary}</Alert>}
            <PlotBoundaryEditor
              locale={locale}
              initialCenter={mapCenter}
              locationSummary={locationSummary}
              value={form.boundary}
              boundarySource={derivedBoundarySource}
              onChange={(polygon, approxAreaSqm) => {
                setErrors((prev) => {
                  const copy = { ...prev };
                  delete copy.boundary;
                  return copy;
                });
                setForm((prev) => ({
                  ...prev,
                  boundary: polygon,
                  approxAreaSqm,
                }));
              }}
            />
          </CardContent>
          <CardFooter>
            <Button variant="secondary" onClick={handleBack}>
              {dict.wizard.back}
            </Button>
            <Button
              variant="secondary"
              isLoading={saving}
              onClick={() => persistPlot("draft")}
            >
              {dict.wizard.saveDraft}
            </Button>
            <Button variant="primary" onClick={handleNext}>
              {dict.wizard.next}
            </Button>
          </CardFooter>
        </Card>
      )}

      {/* Step 3: Characteristics & Pricing */}
      {step === 2 && (
        <Card>
          <CardHeader>
            <CardTitle>{dict.wizard.steps.pricing}</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <FormField
              id="plot-price"
              label={locale === "sw" ? "Bei ya Mauzo (TZS)" : "Asking Price (TZS)"}
              required
              requiredLabel={dict.common.required}
              error={errors.askingPriceTzs}
              helperText={
                pricePerSqm
                  ? `~TZS ${Math.round(pricePerSqm).toLocaleString()} ${dict.units.perSqm}`
                  : undefined
              }
            >
              <Input
                id="plot-price"
                inputMode="numeric"
                value={form.askingPriceTzs}
                onChange={(e) =>
                  setForm({ ...form, askingPriceTzs: e.target.value })
                }
                aria-invalid={Boolean(errors.askingPriceTzs)}
                placeholder="28000000"
              />
            </FormField>

            <FormField
              id="plot-payment-terms"
              label={locale === "sw" ? "Masharti ya Malipo" : "Payment Terms"}
            >
              <Select
                id="plot-payment-terms"
                value={form.paymentTerms}
                onChange={(e) =>
                  setForm({
                    ...form,
                    paymentTerms: e.target.value as PaymentTerms,
                  })
                }
              >
                <option value="cash_only">
                  {locale === "sw" ? "Taslimu pekee" : "Cash only"}
                </option>
                <option value="installments_available">
                  {dict.units.installments}
                </option>
                <option value="negotiable_terms">
                  {dict.units.negotiable}
                </option>
              </Select>
            </FormField>

            <FormField
              id="plot-width"
              label={locale === "sw" ? "Upana (mita)" : "Approx. Width (m)"}
            >
              <Input
                id="plot-width"
                inputMode="decimal"
                value={form.widthMeters}
                onChange={(e) =>
                  setForm({ ...form, widthMeters: e.target.value })
                }
              />
            </FormField>

            <FormField
              id="plot-length"
              label={locale === "sw" ? "Urefu (mita)" : "Approx. Length (m)"}
            >
              <Input
                id="plot-length"
                inputMode="decimal"
                value={form.lengthMeters}
                onChange={(e) =>
                  setForm({ ...form, lengthMeters: e.target.value })
                }
              />
            </FormField>

            <FormField
              id="plot-road"
              label={locale === "sw" ? "Barabara ya Kufika" : "Road Access"}
            >
              <Input
                id="plot-road"
                value={form.roadAccess}
                onChange={(e) =>
                  setForm({ ...form, roadAccess: e.target.value })
                }
              />
            </FormField>

            <FormField
              id="plot-terrain"
              label={locale === "sw" ? "Mwinuko / Ardhi" : "Terrain"}
            >
              <Input
                id="plot-terrain"
                value={form.terrain}
                onChange={(e) => setForm({ ...form, terrain: e.target.value })}
              />
            </FormField>

            <div className="flex flex-wrap gap-6 pt-2 sm:col-span-2">
              <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.negotiable}
                  onChange={(e) =>
                    setForm({ ...form, negotiable: e.target.checked })
                  }
                  className="h-4 w-4 accent-[var(--brand-primary)]"
                />
                {dict.units.negotiable}
              </label>

              <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.waterAvailable}
                  onChange={(e) =>
                    setForm({ ...form, waterAvailable: e.target.checked })
                  }
                  className="h-4 w-4 accent-[var(--brand-primary)]"
                />
                {locale === "sw" ? "Maji yanapatikana" : "Water available"}
              </label>

              <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.electricityAvailable}
                  onChange={(e) =>
                    setForm({ ...form, electricityAvailable: e.target.checked })
                  }
                  className="h-4 w-4 accent-[var(--brand-primary)]"
                />
                {locale === "sw" ? "Umeme unapatikana" : "Electricity available"}
              </label>
            </div>
          </CardContent>
          <CardFooter>
            <Button variant="secondary" onClick={handleBack}>
              {dict.wizard.back}
            </Button>
            <Button
              variant="secondary"
              isLoading={saving}
              onClick={() => persistPlot("draft")}
            >
              {dict.wizard.saveDraft}
            </Button>
            <Button variant="primary" onClick={handleNext}>
              {dict.wizard.next}
            </Button>
          </CardFooter>
        </Card>
      )}

      {/* Step 4: Documentation & Media */}
      {step === 3 && (
        <Card>
          <CardHeader>
            <CardTitle>{dict.wizard.steps.media}</CardTitle>
            <CardDescription>
              {locale === "sw"
                ? "Nyaraka zote zinazopakiwa hubaki zikisubiri uhakiki — mfumo hauthibitishi umiliki kiotomatiki."
                : "Uploaded documents remain marked as pending review — the platform never claims automated legal verification."}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                id="plot-survey-status"
                label={locale === "sw" ? "Hali ya Upimaji" : "Survey Status"}
              >
                <Select
                  id="plot-survey-status"
                  value={form.surveyStatus}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      surveyStatus: e.target.value as SurveyStatus,
                    })
                  }
                >
                  <option value="unsurveyed">
                    {locale === "sw" ? "Hakijapimwa" : "Unsurveyed"}
                  </option>
                  <option value="survey_in_progress">
                    {locale === "sw" ? "Upimaji unaendelea" : "Survey in progress"}
                  </option>
                  <option value="surveyed_with_plan">
                    {locale === "sw"
                      ? "Kimepimwa (kina ramani ya upimaji)"
                      : "Surveyed with survey plan"}
                  </option>
                </Select>
              </FormField>

              <FormField
                id="plot-ownership"
                label={locale === "sw" ? "Aina ya Umiliki" : "Ownership Category"}
              >
                <Select
                  id="plot-ownership"
                  value={form.ownershipCategory}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      ownershipCategory: e.target.value as OwnershipCategory,
                    })
                  }
                >
                  <option value="title_deed">Title Deed (Hati Miliki)</option>
                  <option value="offer_letter">Offer Letter</option>
                  <option value="customary_ccro">Customary Right (CCRO)</option>
                  <option value="sale_agreement">Sale Agreement</option>
                  <option value="other">Other</option>
                </Select>
              </FormField>
            </div>

            {/* Photos Upload */}
            <div className="flex flex-col gap-3 rounded-[10px] border border-[var(--border-subtle)] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold text-[var(--text-primary)]">
                  {locale === "sw" ? "Picha za Kiwanja" : "Plot Photographs"}
                </span>
                <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-xs font-medium hover:bg-[var(--bg-surface-warm)]">
                  <ImagePlus className="h-4 w-4" aria-hidden="true" />
                  {locale === "sw" ? "Ongeza Picha" : "Add Photos"}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handlePhotoUpload}
                    className="sr-only"
                  />
                </label>
              </div>

              {form.photos.length > 0 && (
                <ul className="grid gap-2 sm:grid-cols-2">
                  {form.photos.map((photo) => (
                    <li
                      key={photo.id}
                      className="flex items-center justify-between gap-2 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
                    >
                      <span className="truncate font-medium">{photo.name}</span>
                      <div className="flex items-center gap-2">
                        {photo.isCover && <Badge variant="brand">Cover</Badge>}
                        <button
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              photos: prev.photos.filter(
                                (p) => p.id !== photo.id,
                              ),
                            }))
                          }
                          aria-label={`Remove ${photo.name}`}
                          className="p-1 text-[var(--status-danger-fg)] hover:opacity-80"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Supporting Survey Document Upload */}
            <div className="flex flex-col gap-3 rounded-[10px] border border-[var(--border-subtle)] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold text-[var(--text-primary)]">
                  {locale === "sw"
                    ? "Hati ya Upimaji / Nyaraka za Msaada"
                    : "Survey Plan / Supporting Documents"}
                </span>
                <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-xs font-medium hover:bg-[var(--bg-surface-warm)]">
                  <FileText className="h-4 w-4" aria-hidden="true" />
                  {locale === "sw" ? "Ambatanisha Hati" : "Attach Survey Plan"}
                  <input
                    type="file"
                    accept=".pdf,image/*"
                    onChange={(e) => handleDocumentUpload(e, "survey_plan")}
                    className="sr-only"
                  />
                </label>
              </div>

              {form.supportingDocuments.length > 0 && (
                <ul className="flex flex-col gap-2">
                  {form.supportingDocuments.map((doc) => (
                    <li
                      key={doc.id}
                      className="flex items-center justify-between gap-2 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
                    >
                      <span className="truncate font-medium">{doc.name}</span>
                      <div className="flex items-center gap-2">
                        <Badge variant="info">Pending review</Badge>
                        <button
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              supportingDocuments:
                                prev.supportingDocuments.filter(
                                  (d) => d.id !== doc.id,
                                ),
                            }))
                          }
                          aria-label={`Remove ${doc.name}`}
                          className="p-1 text-[var(--status-danger-fg)] hover:opacity-80"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </CardContent>
          <CardFooter>
            <Button variant="secondary" onClick={handleBack}>
              {dict.wizard.back}
            </Button>
            <Button
              variant="secondary"
              isLoading={saving}
              onClick={() => persistPlot("draft")}
            >
              {dict.wizard.saveDraft}
            </Button>
            <Button variant="primary" onClick={handleNext}>
              {dict.wizard.next}
            </Button>
          </CardFooter>
        </Card>
      )}

      {/* Step 5: Review & Submit */}
      {step === 4 && (
        <Card>
          <CardHeader>
            <CardTitle>{dict.wizard.steps.review}</CardTitle>
            <CardDescription>{dict.demoData.disclaimer}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            <div className="grid gap-4 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-[var(--text-muted)]">
                  {locale === "sw" ? "Kiwanja" : "Plot"}
                </p>
                <p className="text-base font-semibold text-[var(--text-primary)]">
                  {form.title || "—"}
                </p>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  {locationSummary}
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <PriceDisplay
                  amountTzs={validPrice}
                  pricePerSqmTzs={pricePerSqm}
                  negotiable={form.negotiable}
                  installmentsAvailable={
                    form.paymentTerms === "installments_available"
                  }
                  locale={locale}
                />
                <AreaDisplay
                  areaSqm={form.approxAreaSqm}
                  isApproximate
                  secondaryUnit="acres"
                  locale={locale}
                />
              </div>
            </div>

            <BoundaryTrustBadge
              source={derivedBoundarySource}
              locale={locale}
              showDetail
            />
          </CardContent>
          <CardFooter>
            <Button variant="secondary" onClick={handleBack}>
              {dict.wizard.back}
            </Button>
            <Button
              variant="secondary"
              isLoading={saving}
              onClick={() => persistPlot("draft")}
            >
              {dict.wizard.saveDraft}
            </Button>
            <Button
              variant="primary"
              isLoading={saving}
              onClick={() => setSubmitDialogOpen(true)}
            >
              {dict.wizard.submitReview}
            </Button>
          </CardFooter>
        </Card>
      )}

      <Dialog
        open={submitDialogOpen}
        onClose={() => setSubmitDialogOpen(false)}
        title={dict.wizard.submitConfirmTitle}
        description={dict.wizard.submitConfirmBody}
        closeLabel={dict.common.close}
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setSubmitDialogOpen(false)}
            >
              {dict.common.cancel}
            </Button>
            <Button
              variant="primary"
              isLoading={saving}
              onClick={() => persistPlot("submitted")}
            >
              {dict.wizard.submitReview}
            </Button>
          </>
        }
      >
        <p className="text-sm font-medium text-[var(--text-primary)]">
          {form.title || "Untitled Plot"} — {locationSummary}
        </p>
      </Dialog>
    </div>
  );
}

