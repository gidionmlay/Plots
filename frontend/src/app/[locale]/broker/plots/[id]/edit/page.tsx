import * as React from "react";
import { notFound } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { isValidLocale } from "@/i18n/config";
import { EditPlotLoader } from "./edit-plot-loader";

async function EditPlotContent({
  params,
}: Readonly<{
  params: Promise<{ locale: string; id: string }>;
}>) {
  const { locale, id } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  return <EditPlotLoader locale={locale} plotId={decodeURIComponent(id)} />;
}

export default function EditPlotPage({
  params,
}: Readonly<{
  params: Promise<{ locale: string; id: string }>;
}>) {
  return (
    <React.Suspense
      fallback={
        <div className="flex flex-col gap-4">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-64 w-full" />
        </div>
      }
    >
      <EditPlotContent params={params} />
    </React.Suspense>
  );
}
