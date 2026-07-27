import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { AuthAside } from "@/components/layout/auth-aside";

/**
 * A split screen rather than a card centred in an empty page. The right panel
 * carries the argument for signing up, so the moment of highest intent is
 * also the moment the product is making its case — and the form no longer
 * floats in a void, which is what made it read as unfinished.
 */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex flex-col">
        <header className="flex h-16 shrink-0 items-center justify-between px-6 lg:px-10">
          <Logo />
          <div className="flex items-center gap-1">
            <Link
              href="/"
              className="flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[0.8125rem] font-medium text-fg-muted transition-colors hover:bg-surface-hover hover:text-fg"
            >
              <ArrowLeft className="size-3.5" />
              Back
            </Link>
            <ThemeToggle />
          </div>
        </header>

        <main className="flex flex-1 items-center justify-center px-6 py-12 lg:px-10">
          <div className="w-full max-w-92">{children}</div>
        </main>

        <footer className="flex h-16 shrink-0 items-center px-6 lg:px-10">
          <p className="text-xs text-fg-subtle">
            Trusted by universities, career centers and graduate programs.
          </p>
        </footer>
      </div>

      <AuthAside />
    </div>
  );
}
