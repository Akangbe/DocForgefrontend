import {
  FileSearch2,
  FileText,
  GraduationCap,
  LayoutDashboard,
  Mails,
  Search,
} from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * A rendered facsimile of the real ATS Review screen, built from live tokens
 * rather than a screenshot: it stays sharp at any DPI, follows the user's
 * theme, and never goes stale when the product changes.
 *
 * The entire composition is decorative — the surrounding copy carries the
 * meaning — so it is hidden from assistive technology and from the tab order.
 */

const MATCHED = ["Product strategy", "Roadmapping", "SQL", "A/B testing", "Stakeholder mgmt"];
const MISSING = ["Figma", "Go-to-market"];

const RAIL_ICONS = [LayoutDashboard, FileText, Mails, GraduationCap, FileSearch2];

export function HeroProductVisual({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("relative select-none", className)}>
      {/* Ambient wash behind the frame. Keeps the window from sitting flat on
          the canvas without resorting to a decorative gradient blob. */}
      <div className="pointer-events-none absolute -inset-x-12 -top-16 -bottom-20 rounded-[3rem] bg-brand/[0.06] blur-3xl dark:bg-brand/[0.10]" />

      <div className="relative overflow-hidden rounded-xl border border-line bg-surface shadow-xl ring-inset-highlight">
        <AppChrome />

        <div className="flex">
          <Rail />

          <div className="min-w-0 flex-1">
            <Topbar />

            <div className="grid gap-4 bg-canvas p-4 sm:grid-cols-[minmax(0,1fr)_13.5rem]">
              <ResumeSheet />
              <AnalysisPanel />
            </div>
          </div>
        </div>
      </div>

      <GenerationToast className="absolute -bottom-5 left-6 hidden sm:flex" />
    </div>
  );
}

/* ---------------------------------------------------------------- chrome */

function AppChrome() {
  return (
    <div className="flex h-8 items-center gap-1.5 border-b border-line bg-surface-sunken px-3.5">
      <span className="size-2 rounded-full bg-fg-faint/45" />
      <span className="size-2 rounded-full bg-fg-faint/45" />
      <span className="size-2 rounded-full bg-fg-faint/45" />
      <span className="ml-3 truncate text-[0.625rem] text-fg-faint">
        docforge.app/ats-review
      </span>
    </div>
  );
}

function Rail() {
  return (
    <div className="hidden w-11 shrink-0 flex-col items-center gap-1 border-r border-line bg-sidebar py-3 sm:flex">
      <div className="mb-2 flex size-6 items-center justify-center rounded-md bg-primary text-primary-foreground">
        <FileText className="size-3.5" />
      </div>
      {RAIL_ICONS.map((Icon, i) => (
        <div
          key={i}
          className={cn(
            "flex size-6 items-center justify-center rounded-md",
            /* The ATS Review item is the active one, matching the URL. */
            i === 4 ? "bg-surface text-fg shadow-xs" : "text-fg-faint"
          )}
        >
          <Icon className="size-3.5" />
        </div>
      ))}
    </div>
  );
}

function Topbar() {
  return (
    <div className="flex h-10 items-center gap-2 border-b border-line px-3.5">
      <p className="truncate text-[0.6875rem] font-medium text-fg">ATS Review</p>
      <span className="text-[0.6875rem] text-fg-faint">/</span>
      <p className="truncate text-[0.6875rem] text-fg-muted">Senior Product Manager</p>
      <div className="ml-auto flex items-center gap-1.5 rounded-md border border-line px-2 py-1">
        <Search className="size-2.5 text-fg-faint" />
        <span className="text-[0.5625rem] text-fg-faint">Search</span>
        <kbd className="rounded-[3px] bg-surface-sunken px-1 text-[0.5rem] text-fg-faint">
          ⌘K
        </kbd>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------- document */

/**
 * Only the top of the document is rendered, cropped by the frame. Showing a
 * legible fragment at true type sizes is far more convincing than shrinking a
 * whole page into unreadable gray bars.
 */
function ResumeSheet() {
  return (
    <div className="overflow-hidden rounded-lg border border-line bg-surface px-5 pt-5 shadow-xs">
      <p className="font-display text-[0.9375rem] leading-tight text-fg">
        Amara Okafor
      </p>
      <p className="mt-0.5 text-[0.5625rem] text-fg-muted">
        Senior Product Manager · Berlin, DE · amara@example.com
      </p>

      <div className="mt-3.5 flex items-center gap-2">
        <p className="eyebrow text-[0.5rem] text-fg-subtle">Experience</p>
        <span className="h-px flex-1 bg-line" />
      </div>

      <div className="mt-2.5 space-y-2.5">
        <Entry
          role="Product Manager, Payments"
          org="Northwind"
          period="2021 — Present"
          widths={[96, 82]}
        />
        <Entry
          role="Associate PM, Growth"
          org="Vantage"
          period="2019 — 2021"
          widths={[91, 68]}
        />
      </div>

      <div className="mt-3.5 flex items-center gap-2">
        <p className="eyebrow text-[0.5rem] text-fg-subtle">Skills</p>
        <span className="h-px flex-1 bg-line" />
      </div>
      <div className="mt-2 flex flex-wrap gap-1 pb-5">
        {["Product strategy", "SQL", "Roadmapping", "A/B testing"].map((s) => (
          <span
            key={s}
            className="rounded border border-line px-1.5 py-0.5 text-[0.5rem] text-fg-muted"
          >
            {s}
          </span>
        ))}
      </div>
    </div>
  );
}

function Entry({
  role,
  org,
  period,
  widths,
}: {
  role: string;
  org: string;
  period: string;
  widths: [number, number];
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <p className="truncate text-[0.625rem] font-semibold text-fg">
          {role} <span className="font-normal text-fg-muted">· {org}</span>
        </p>
        <p className="shrink-0 text-[0.5rem] text-fg-faint tabular">{period}</p>
      </div>
      {/* Body copy below the headline resolves to texture — the eye reads the
          hierarchy, not the words. */}
      <div className="mt-1.5 space-y-1">
        {widths.map((w, i) => (
          <div
            key={i}
            className="h-[3px] rounded-full bg-fg/[0.09]"
            style={{ width: `${w}%` }}
          />
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------- analysis */

function AnalysisPanel() {
  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-lg border border-line bg-surface p-3.5 shadow-xs">
        <p className="eyebrow text-[0.5rem] text-fg-subtle">ATS match</p>
        <div className="mt-2.5 flex items-center gap-3">
          <ScoreRing value={92} />
          <div className="min-w-0">
            <p className="text-[0.625rem] leading-tight font-medium text-fg">
              Strong match
            </p>
            <p className="mt-0.5 text-[0.5625rem] leading-tight text-fg-muted">
              Above the 90th percentile for this role
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-line bg-surface p-3.5 shadow-xs">
        <div className="flex items-center justify-between">
          <p className="eyebrow text-[0.5rem] text-fg-subtle">Matched</p>
          <span className="text-[0.5625rem] text-fg-faint tabular">
            {MATCHED.length}
          </span>
        </div>
        <div className="mt-2 flex flex-wrap gap-1">
          {MATCHED.map((k) => (
            <Chip key={k} tone="success">
              {k}
            </Chip>
          ))}
        </div>

        <div className="mt-3 flex items-center justify-between">
          <p className="eyebrow text-[0.5rem] text-fg-subtle">Missing</p>
          <span className="text-[0.5625rem] text-fg-faint tabular">
            {MISSING.length}
          </span>
        </div>
        <div className="mt-2 flex flex-wrap gap-1">
          {MISSING.map((k) => (
            <Chip key={k} tone="warning">
              {k}
            </Chip>
          ))}
        </div>
      </div>
    </div>
  );
}

function Chip({
  children,
  tone,
}: {
  children: React.ReactNode;
  tone: "success" | "warning";
}) {
  return (
    <span
      className={cn(
        "rounded border px-1.5 py-0.5 text-[0.5rem] leading-none",
        tone === "success"
          ? "border-success/25 bg-success/10 text-success"
          : "border-warning/30 bg-warning/12 text-warning"
      )}
    >
      {children}
    </span>
  );
}

function ScoreRing({ value }: { value: number }) {
  const r = 17;
  const circumference = 2 * Math.PI * r;
  const offset = circumference * (1 - value / 100);

  return (
    <div className="relative size-11 shrink-0">
      <svg viewBox="0 0 40 40" className="size-full -rotate-90">
        <circle
          cx="20"
          cy="20"
          r={r}
          fill="none"
          strokeWidth="3.5"
          className="stroke-line"
        />
        <circle
          cx="20"
          cy="20"
          r={r}
          fill="none"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="stroke-success"
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-[0.6875rem] font-semibold text-fg tabular">
        {value}
      </span>
    </div>
  );
}

/* ----------------------------------------------------------------- toast */

function GenerationToast({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "items-center gap-2.5 rounded-lg border border-line bg-surface py-2 pr-3.5 pl-2.5 shadow-lg",
        className
      )}
    >
      <span className="relative flex size-4 items-center justify-center">
        <span className="absolute inline-flex size-4 animate-ping rounded-full bg-success/25" />
        <span className="relative size-1.5 rounded-full bg-success" />
      </span>
      <p className="text-[0.6875rem] font-medium text-fg">
        Resume tailored
        <span className="ml-1.5 font-normal text-fg-subtle tabular">8.2s</span>
      </p>
    </div>
  );
}
