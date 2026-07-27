"use client";

import Link from "next/link";

import { Logo } from "@/components/layout/logo";
import { Container } from "@/components/marketing/primitives";
import { useTenant } from "@/providers/tenant-provider";

const columns: { heading: string; links: { label: string; href: string }[] }[] = [
  {
    heading: "Product",
    links: [
      { label: "Resume builder", href: "/#features" },
      { label: "Cover letters", href: "/#features" },
      { label: "Statements of purpose", href: "/#features" },
      { label: "ATS review", href: "/#features" },
    ],
  },
  {
    heading: "Plans",
    links: [
      { label: "Pricing", href: "/pricing" },
      { label: "Manage subscription", href: "/subscription" },
    ],
  },
  {
    heading: "Account",
    links: [
      { label: "Log in", href: "/login" },
      { label: "Create account", href: "/register" },
      { label: "Your profile", href: "/profile" },
    ],
  },
];

/**
 * A four-column footer with the wordmark on its own column. Footers are the
 * last thing a buyer sees before deciding whether a product is a company or a
 * side project, so this one is dense and complete rather than a single row of
 * three links.
 */
export function SiteFooter() {
  const tenant = useTenant();

  return (
    <footer className="border-t border-line bg-surface-sunken/40">
      <Container>
        <div className="grid gap-12 py-16 md:grid-cols-12">
          <div className="md:col-span-4">
            <Logo />
            <p className="mt-4 max-w-60 text-[0.8125rem] leading-relaxed text-fg-muted">
              Professional resumes, cover letters and statements of purpose —
              generated, tailored and reviewed in one place.
            </p>
          </div>

          {columns.map((column) => (
            <div key={column.heading} className="md:col-span-2 lg:col-span-2">
              <h2 className="eyebrow text-fg-subtle">{column.heading}</h2>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-[0.8125rem] text-fg-muted transition-colors hover:text-fg"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-3 border-t border-line py-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-fg-subtle">
            © {new Date().getFullYear()} {tenant.name}. All rights reserved.
          </p>
          <p className="text-xs text-fg-subtle">
            Built for universities, career centers and graduate programs.
          </p>
        </div>
      </Container>
    </footer>
  );
}
