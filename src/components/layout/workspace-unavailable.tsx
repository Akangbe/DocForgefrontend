import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { Button } from "@/components/ui/button";

type Reason = "unknown" | "suspended";

const COPY: Record<
  Reason,
  { eyebrow: string; title: string; body: string; detail: string }
> = {
  unknown: {
    eyebrow: "Workspace not found",
    title: "This domain isn’t connected to a workspace.",
    body: "The address resolves to DocForge, but no workspace has claimed it yet. If you are setting this domain up, it needs to be registered before it will serve your institution’s branding.",
    detail: "If you reached this from a link, the address may be out of date.",
  },
  suspended: {
    eyebrow: "Workspace suspended",
    title: "This workspace is currently unavailable.",
    body: "Access has been paused by an administrator. Documents and profiles are unaffected and will be available again once the workspace is reactivated.",
    detail: "An administrator at your institution can restore access.",
  },
};

/**
 * A terminal state for a white-label domain that cannot be served.
 *
 * Rendered without tenant branding on purpose — the whole reason this screen
 * exists is that there is no trustworthy branding to apply. It stays in
 * DocForge's own design language so it reads as a considered product state
 * rather than as a server error page, which is what a visitor to a
 * misconfigured institutional domain would otherwise see.
 */
export function WorkspaceUnavailable({
  reason = "unknown",
  host,
}: {
  reason?: Reason;
  host?: string;
}) {
  const copy = COPY[reason];

  return (
    <main className="relative flex min-h-screen items-center bg-background px-6 lg:px-10">
      <div
        aria-hidden
        className="bg-grid pointer-events-none absolute inset-0 text-fg mask-fade-b opacity-50"
      />

      <div className="relative mx-auto w-full max-w-xl">
        <p className="eyebrow text-fg-subtle">{copy.eyebrow}</p>

        <h1 className="font-display mt-5 text-display-sm font-normal text-fg sm:text-display-md">
          {copy.title}
        </h1>

        <p className="mt-5 text-[0.9375rem] leading-relaxed text-fg-muted">
          {copy.body}
        </p>

        {host && (
          <div className="mt-6 flex items-center gap-2.5 rounded-lg border border-line bg-surface px-3.5 py-2.5 shadow-xs">
            <span className="eyebrow shrink-0 text-fg-faint">Domain</span>
            <code className="truncate font-mono text-[0.8125rem] text-fg">
              {host}
            </code>
          </div>
        )}

        <p className="mt-6 text-[0.8125rem] leading-relaxed text-fg-subtle">
          {copy.detail}
        </p>

        <div className="mt-8">
          <Button asChild size="xl" variant="outline">
            <Link href="https://docforge.app" rel="noreferrer">
              Go to DocForge
              <ArrowUpRight className="size-4" />
            </Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
