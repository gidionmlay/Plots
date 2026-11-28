import { notFound } from "next/navigation";
import { AppShell } from "@/components/shared/app-shell";
import { isValidLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

export default async function BrokerLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const dict = getDictionary(locale);

  return (
    <AppShell
      locale={locale}
      environmentLabel={dict.navigation.brokerWorkspace}
      navItems={[
        {
          href: `/${locale}/broker`,
          label: dict.navigation.plotInventory,
        },
        {
          href: `/${locale}/broker/plots/new`,
          label: dict.navigation.registerPlot,
        },
        {
          href: `/${locale}/design-system`,
          label: dict.navigation.designSystem,
        },
        {
          href: `/${locale}/admin`,
          label: dict.navigation.adminDashboard,
          disabled: true,
          badge: "Phase 3",
        },
        {
          href: `/${locale}/marketplace`,
          label: dict.navigation.publicMarketplace,
          disabled: true,
          badge: "Phase 4",
        },
      ]}
    >
      {children}
    </AppShell>
  );
}

