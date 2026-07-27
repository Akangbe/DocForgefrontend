import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Logo } from "@/components/layout/logo";

/**
 * Set in the editorial display face, like the marketing pages. A 404 is often
 * a first impression from a stale link, so it should look like the same
 * company that made the homepage.
 */
export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="flex h-16 shrink-0 items-center px-6 lg:px-10">
        <Logo />
      </header>

      <main className="relative flex flex-1 items-center px-6 lg:px-10">
        <div
          aria-hidden
          className="bg-grid pointer-events-none absolute inset-0 text-fg mask-fade-b opacity-50"
        />
        <div className="relative mx-auto w-full max-w-lg">
          <p className="eyebrow text-brand">Error 404</p>
          <h1 className="font-display mt-5 text-display-md font-normal text-fg">
            This page doesn&rsquo;t exist.
          </h1>
          <p className="mt-5 max-w-md text-[0.9375rem] leading-relaxed text-fg-muted">
            The link may be out of date, or the document may have been moved or
            deleted.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="xl">
              <Link href="/dashboard">Go to your dashboard</Link>
            </Button>
            <Button asChild size="xl" variant="outline">
              <Link href="/">
                <ArrowLeft className="size-4" />
                Back to home
              </Link>
            </Button>
          </div>
        </div>
      </main>

      <footer className="h-16 shrink-0" />
    </div>
  );
}
