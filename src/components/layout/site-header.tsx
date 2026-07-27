"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Container } from "@/components/marketing/primitives";
import { useAuth } from "@/providers/auth-provider";
import { cn } from "@/lib/utils";

const links = [
  { href: "/#features", label: "Product" },
  { href: "/pricing", label: "Pricing" },
];

export function SiteHeader() {
  const { isAuthenticated, isLoading } = useAuth();
  const [open, setOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);

  /* The header is borderless over the hero and gains its hairline only once
     the page has moved. A rule that is always there cuts the hero in half. */
  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* Close the mobile sheet when the viewport grows past the breakpoint,
     otherwise it stays mounted and invisible with focus trapped inside. */
  React.useEffect(() => {
    if (!open) return;
    const mq = window.matchMedia("(min-width: 768px)");
    const onChange = () => mq.matches && setOpen(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [open]);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 bg-background/80 backdrop-blur-md transition-shadow duration-200",
        scrolled || open
          ? "border-b border-line"
          : "border-b border-transparent"
      )}
    >
      <Container>
        <div className="flex h-16 items-center justify-between gap-6">
          <div className="flex items-center gap-8">
            <Logo />
            <nav className="hidden items-center gap-1 md:flex">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="rounded-md px-2.5 py-1.5 text-[0.8125rem] font-medium text-fg-muted transition-colors hover:bg-surface-hover hover:text-fg"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="hidden items-center gap-1.5 md:flex">
            <ThemeToggle />
            <span aria-hidden className="mx-1.5 h-4 w-px bg-line" />
            {!isLoading && isAuthenticated ? (
              <Button asChild size="lg">
                <Link href="/dashboard">Go to dashboard</Link>
              </Button>
            ) : (
              <>
                <Button asChild variant="ghost" size="lg">
                  <Link href="/login">Log in</Link>
                </Button>
                <Button asChild size="lg">
                  <Link href="/register">Start free</Link>
                </Button>
              </>
            )}
          </div>

          <div className="flex items-center gap-1 md:hidden">
            <ThemeToggle />
            <Button
              variant="ghost"
              size="icon"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X className="size-4.5" /> : <Menu className="size-4.5" />}
            </Button>
          </div>
        </div>
      </Container>

      {open && (
        <Container className="md:hidden">
          <nav className="flex flex-col gap-1 pt-2 pb-5">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-md px-2 py-2.5 text-sm font-medium text-fg-muted hover:bg-surface-hover hover:text-fg"
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-3 flex flex-col gap-2 border-t border-line pt-4">
              {!isLoading && isAuthenticated ? (
                <Button asChild size="xl">
                  <Link href="/dashboard">Go to dashboard</Link>
                </Button>
              ) : (
                <>
                  <Button asChild size="xl">
                    <Link href="/register">Start free</Link>
                  </Button>
                  <Button asChild size="xl" variant="outline">
                    <Link href="/login">Log in</Link>
                  </Button>
                </>
              )}
            </div>
          </nav>
        </Container>
      )}
    </header>
  );
}
