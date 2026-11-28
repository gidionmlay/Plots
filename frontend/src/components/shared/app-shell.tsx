"use client";

import * as React from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { LocaleSwitcher } from "@/components/shared/locale-switcher";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { cn } from "@/lib/utils";

export interface NavItem {
  href: string;
  label: string;
  active?: boolean;
  disabled?: boolean;
  badge?: string;
}

export interface AppShellProps {
  locale: Locale;
  environmentLabel: string;
  navItems: readonly NavItem[];
  children: React.ReactNode;
}

/**
 * Responsive application shell shared across Broker Workspace, Marketplace, and Admin.
 * Uses a persistent sidebar on desktop (>=1024px) and an accessible slide-over drawer on mobile.
 */
export function AppShell({
  locale,
  environmentLabel,
  navItems,
  children,
}: AppShellProps) {
  const dict = getDictionary(locale);
  const [drawerOpen, setDrawerOpen] = React.useState(false);

  React.useEffect(() => {
    if (!drawerOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDrawerOpen(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [drawerOpen]);

  const renderNavLinks = (onNavigate?: () => void) => (
    <nav aria-label={environmentLabel} className="flex flex-col gap-1">
      {navItems.map((item) =>
        item.disabled ? (
          <span
            key={item.href}
            aria-disabled="true"
            className="flex min-h-[44px] cursor-not-allowed items-center justify-between rounded-[6px] px-3 text-sm text-[var(--text-muted)] opacity-70"
          >
            <span>{item.label}</span>
            {item.badge && <Badge variant="neutral">{item.badge}</Badge>}
          </span>
        ) : (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={item.active ? "page" : undefined}
            className={cn(
              "flex min-h-[44px] items-center justify-between rounded-[6px] px-3 text-sm font-medium transition-colors",
              item.active
                ? "bg-[var(--bg-surface-warm)] text-[var(--text-primary)]"
                : "text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]",
            )}
          >
            <span>{item.label}</span>
            {item.badge && <Badge variant="brand">{item.badge}</Badge>}
          </Link>
        ),
      )}
    </nav>
  );

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-[6px] focus:bg-[var(--brand-primary)] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        {dict.navigation.skipToContent}
      </a>

      <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label={dict.navigation.menu}
              aria-expanded={drawerOpen}
              className="inline-flex h-11 w-11 items-center justify-center rounded-[6px] border border-[var(--border-subtle)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            <Link
              href={`/${locale}`}
              className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-[var(--text-primary)]"
            >
              <span>{dict.app.name}</span>
              <Badge variant="brand">{environmentLabel}</Badge>
            </Link>
          </div>

          <React.Suspense
            fallback={
              <span className="inline-flex min-h-[44px] items-center rounded-[6px] border border-[var(--border-subtle)] px-3.5 text-sm text-[var(--text-muted)]">
                {dict.language.switchTo}
              </span>
            }
          >
            <LocaleSwitcher locale={locale} />
          </React.Suspense>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-[1280px] flex-1">
        <aside className="hidden w-60 shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-5 lg:block">
          {renderNavLinks()}
        </aside>

        <main
          id="main-content"
          className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8"
        >
          {children}
        </main>
      </div>

      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-black/45 lg:hidden"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setDrawerOpen(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={environmentLabel}
            className="flex h-full w-72 max-w-[85vw] flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
          >
            <div className="mb-4 flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <span className="font-semibold text-[var(--text-primary)]">
                {dict.app.name}
              </span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label={dict.navigation.closeMenu}
                className="inline-flex h-11 w-11 items-center justify-center rounded-[6px] text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            {renderNavLinks(() => setDrawerOpen(false))}
          </div>
        </div>
      )}
    </div>
  );
}

