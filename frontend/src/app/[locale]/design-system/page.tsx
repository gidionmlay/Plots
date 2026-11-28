import { notFound } from "next/navigation";
import { AppShell } from "@/components/shared/app-shell";
import { isValidLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { createPlotRepository } from "@/services";
import { DesignSystemShowcase } from "./showcase-client";

export default async function DesignSystemPage({
  params,
}: Readonly<{
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const dict = getDictionary(locale);
  const plotRepository = createPlotRepository();
  const samplePlots = await plotRepository.listPlots();

  return (
    <AppShell
      locale={locale}
      environmentLabel={dict.navigation.designSystem}
      navItems={[
        {
          href: `/${locale}/design-system`,
          label: dict.navigation.designSystem,
          active: true,
        },
        {
          href: `/${locale}/broker`,
          label: dict.navigation.brokerWorkspace,
        },
        {
          href: `/${locale}/marketplace`,
          label: dict.navigation.publicMarketplace,
          disabled: true,
          badge: "Phase 4",
        },
        {
          href: `/${locale}/admin`,
          label: dict.navigation.adminDashboard,
          disabled: true,
          badge: "Phase 3",
        },
      ]}
    >
      <DesignSystemShowcase locale={locale} samplePlots={samplePlots} />
    </AppShell>
  );
}

