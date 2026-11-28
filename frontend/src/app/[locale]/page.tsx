import Link from "next/link";
import { notFound } from "next/navigation";
import { LocaleSwitcher } from "@/components/shared/locale-switcher";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert } from "@/components/ui/alert";
import { isValidLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

export default async function LocaleHomePage({
  params,
}: Readonly<{
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const dict = getDictionary(locale);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-6 px-4 py-12 sm:px-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            {dict.app.name}
          </h1>
          <Badge variant="brand">{dict.app.prototypeTag}</Badge>
        </div>

        <LocaleSwitcher locale={locale} />
      </header>

      <Card>
        <CardHeader>
          <CardTitle>{dict.app.phaseNoticeTitle}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <p className="text-[15px] text-[var(--text-secondary)]">
            {dict.app.phaseNoticeBody}
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href={`/${locale}/broker`}
              className={buttonVariants({ variant: "primary" })}
            >
              {dict.app.openBrokerWorkspace}
            </Link>
            <Link
              href={`/${locale}/design-system`}
              className={buttonVariants({ variant: "secondary" })}
            >
              {dict.app.openDesignSystem}
            </Link>
          </div>
        </CardContent>
      </Card>

      <Alert tone="warning" title={dict.demoData.badge}>
        {dict.demoData.disclaimer}
      </Alert>
    </main>
  );
}
