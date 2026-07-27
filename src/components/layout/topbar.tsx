"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { MobileNav } from "@/components/layout/mobile-nav";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { UserMenu } from "@/components/layout/user-menu";
import { resolveCrumbs } from "@/components/layout/nav-config";

export function Topbar({ onOpenCommandPalette }: { onOpenCommandPalette: () => void }) {
  const pathname = usePathname();
  const crumbs = resolveCrumbs(pathname);

  return (
    <header className="app-topbar sticky top-0 z-30 flex h-14 shrink-0 items-center gap-3 border-b border-line bg-background/85 px-4 backdrop-blur-md sm:px-6">
      <MobileNav />

      {crumbs.length > 0 && (
        <nav aria-label="Breadcrumb" className="min-w-0">
          <ol className="flex items-center gap-1.5">
            {crumbs.map((crumb, i) => {
              const last = i === crumbs.length - 1;
              return (
                <li key={crumb.label} className="flex min-w-0 items-center gap-1.5">
                  {i > 0 && (
                    <ChevronRight
                      className="size-3.5 shrink-0 text-fg-faint"
                      aria-hidden
                    />
                  )}
                  {crumb.href && !last ? (
                    <Link
                      href={crumb.href}
                      className="truncate text-[0.8125rem] text-fg-muted transition-colors hover:text-fg"
                    >
                      {crumb.label}
                    </Link>
                  ) : (
                    <span
                      aria-current={last ? "page" : undefined}
                      className="truncate text-[0.8125rem] font-medium text-fg"
                    >
                      {crumb.label}
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>
      )}

      <div className="ml-auto flex items-center gap-1.5">
        {/* A search field that is really a button. It looks like an input so
            it reads as searchable at a glance, but it opens the command
            palette, which is what users actually want. */}
        <button
          type="button"
          onClick={onOpenCommandPalette}
          className="hidden h-8 w-56 items-center gap-2 rounded-lg border border-line bg-surface px-2.5 text-left shadow-xs transition-colors duration-150 ease-out-quint hover:border-line-strong focus-ring md:flex"
        >
          <Search className="size-3.5 shrink-0 text-fg-faint" aria-hidden />
          <span className="flex-1 truncate text-[0.8125rem] text-fg-subtle">
            Search
          </span>
          <kbd className="rounded border border-line bg-surface-sunken px-1 py-0.5 text-[0.625rem] leading-none font-medium text-fg-faint">
            ⌘K
          </kbd>
        </button>

        <Button
          variant="ghost"
          size="icon"
          onClick={onOpenCommandPalette}
          className="md:hidden"
          aria-label="Search"
        >
          <Search className="size-4" />
        </Button>

        <ThemeToggle />
        <span aria-hidden className="mx-1 h-5 w-px bg-line" />
        <UserMenu />
      </div>
    </header>
  );
}
