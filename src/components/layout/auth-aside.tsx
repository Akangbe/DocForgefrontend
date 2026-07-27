"use client";

import { Check } from "lucide-react";

import { useTenant } from "@/providers/tenant-provider";

const PROOF = [
  "Resumes, cover letters and statements of purpose",
  "ATS scoring against the actual job description",
  "One profile behind every document you send",
];

/**
 * The persuasion half of the auth screen. Set on ink with a hairline grid so
 * it reads as a considered brand surface rather than a stock photo — and it
 * costs nothing to load, unlike the hero image this replaces.
 */
export function AuthAside() {
  const tenant = useTenant();

  return (
    <aside className="relative hidden overflow-hidden bg-ink lg:block">
      <div
        aria-hidden
        className="bg-grid pointer-events-none absolute inset-0 text-white opacity-60"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 -right-24 size-[28rem] rounded-full bg-brand/20 blur-3xl"
      />

      <div className="relative flex h-full flex-col justify-between p-12 xl:p-16">
        <p className="eyebrow text-ink-foreground/45">{tenant.name}</p>

        <div>
          <blockquote className="font-display max-w-lg text-display-sm leading-[1.15] font-normal text-ink-foreground xl:text-display-md">
            The application is the easy part. Writing it shouldn&rsquo;t be.
          </blockquote>

          <ul className="mt-12 space-y-4">
            {PROOF.map((item) => (
              <li key={item} className="flex items-start gap-3">
                <span className="mt-0.5 flex size-4.5 shrink-0 items-center justify-center rounded-full bg-white/10">
                  <Check className="size-3 text-ink-foreground" aria-hidden />
                </span>
                <span className="text-[0.875rem] leading-relaxed text-ink-foreground/70">
                  {item}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <p className="max-w-sm text-xs leading-relaxed text-ink-foreground/40">
          Your profile and generated documents belong to you. Export or delete
          them at any time.
        </p>
      </div>
    </aside>
  );
}
