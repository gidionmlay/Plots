import { notFound } from "next/navigation";
import { PlotRegistrationWizard } from "@/features/plots/components/plot-registration-wizard";
import { isValidLocale } from "@/i18n/config";

export default async function NewPlotPage({
  params,
}: Readonly<{
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  return <PlotRegistrationWizard locale={locale} />;
}

