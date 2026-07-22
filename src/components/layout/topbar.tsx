"use client";

import { Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { MobileNav } from "@/components/layout/mobile-nav";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { UserMenu } from "@/components/layout/user-menu";
import { useTenant } from "@/providers/tenant-provider";

export function Topbar({ onOpenCommandPalette }: { onOpenCommandPalette: () => void }) {
  const tenant = useTenant();

  return (
    <header className="app-topbar sticky top-0 z-30 flex h-14 shrink-0 items-center gap-3 border-b border-border bg-background/95 px-4 backdrop-blur supports-backdrop-filter:bg-background/80">
      <MobileNav />
      <Button
        variant="outline"
        size="sm"
        onClick={onOpenCommandPalette}
        className="ml-auto hidden text-muted-foreground sm:flex sm:w-64 sm:justify-between"
      >
        <span className="flex items-center gap-2">
          <Search className="size-4" />
          Search {tenant.name}
        </span>
        <kbd className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium">⌘K</kbd>
      </Button>
      <Button
        variant="ghost"
        size="icon"
        onClick={onOpenCommandPalette}
        className="ml-auto sm:hidden"
        aria-label="Search"
      >
        <Search className="size-4" />
      </Button>
      <div className="flex items-center gap-1">
        <ThemeToggle />
        <UserMenu />
      </div>
    </header>
  );
}
