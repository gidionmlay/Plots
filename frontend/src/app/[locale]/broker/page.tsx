import { notFound } from "next/navigation";
import { BrokerInventoryClient } from "@/features/plots/components/broker-inventory-client";
import { isValidLocale } from "@/i18n/config";

export default async function BrokerInventoryPage({
  params,
}: Readonly<{
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  return <BrokerInventoryClient locale={locale} />;
}

